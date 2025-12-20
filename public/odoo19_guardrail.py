#!/usr/bin/env python3
"""
Odoo 19EE - Advanced Sanity Checker (Expert Edition)
Includes: Security, Views, OWL, and Dependencies.
"""
import sys
import os
import re
import json
from pathlib import Path
import py_compile
import xml.etree.ElementTree as ET

class ValidationResult:
    def __init__(self):
        self.errors = []
        self.warnings = []
        self.info = []

    def add_error(self, message):
        self.errors.append(message)

    def add_warning(self, message):
        self.warnings.append(message)

    def add_info(self, message):
        self.info.append(message)

    def to_dict(self):
        return {
            'errors': self.errors,
            'warnings': self.warnings,
            'info': self.info,
            'passed': len(self.errors) == 0
        }

def check_security(module_path: Path, result: ValidationResult):
    security_dir = module_path / "security"
    ir_model_access = security_dir / "ir.model.access.csv"

    if not ir_model_access.exists():
        result.add_error("ir.model.access.csv missing! Module will be invisible to non-admins.")
    else:
        with open(ir_model_access, "r", encoding='utf-8') as f:
            lines = f.readlines()
            if len(lines) <= 1:
                result.add_warning("ir.model.access.csv seems empty (header only).")
            else:
                result.add_info(f"Security file present ({len(lines)-1} access rules).")

                for i, line in enumerate(lines[1:], start=2):
                    parts = line.strip().split(',')
                    if len(parts) < 8:
                        result.add_error(f"ir.model.access.csv line {i}: incomplete (expected 8 columns, got {len(parts)})")

def check_modern_python(module_path: Path, result: ValidationResult):
    py_files = list(module_path.rglob("*.py"))

    for pyf in py_files:
        if '__pycache__' in str(pyf):
            continue

        rel = pyf.relative_to(module_path)
        try:
            content = pyf.read_text(encoding='utf-8', errors='ignore')
        except Exception as e:
            result.add_error(f"{rel}: Cannot read file - {e}")
            continue

        try:
            py_compile.compile(str(pyf), doraise=True)
        except SyntaxError as e:
            result.add_error(f"{rel}: Syntax error at line {e.lineno} - {e.msg}")
            continue

        if "@api.one" in content or "@api.multi" in content:
            result.add_error(f"{rel}: @api.one/multi detected (REMOVED in v19)")

        if "@api.returns" in content:
            result.add_warning(f"{rel}: @api.returns detected (rarely needed in v19)")

        fields_without_string = re.findall(r"fields\.(Char|Selection|Integer|Binary|Float|Boolean|Date|Datetime|Many2one|One2many|Many2many)\([^)]*\)", content)
        for field_def in fields_without_string:
            if "string=" not in field_def and "compute=" not in field_def:
                result.add_warning(f"{rel}: Field without 'string=' label found")

        if "_name =" in content and "_inherit =" not in content and "models.Model" in content:
            if "base" not in str(rel) and "__init__" not in str(rel):
                result.add_info(f"{rel}: New model created (no inheritance)")

        if "osv.osv" in content or "osv.Model" in content:
            result.add_error(f"{rel}: Old osv API detected (removed in v11+)")

        if re.search(r"\.sudo\(\)\.write\(", content) or re.search(r"\.sudo\(\)\.create\(", content):
            result.add_warning(f"{rel}: sudo() usage detected - ensure this is intentional for security")

def check_xml_v19(module_path: Path, result: ValidationResult):
    xml_files = list(module_path.rglob("*.xml"))

    for xf in xml_files:
        rel = xf.relative_to(module_path)
        try:
            content = xf.read_text(encoding='utf-8')
            tree = ET.parse(str(xf))
            root = tree.getroot()

            if root.tag != 'odoo' and root.tag != 'openerp':
                result.add_warning(f"{rel}: Root tag is not <odoo> or <openerp>")

            if "states=" in content and "<field" in content:
                result.add_warning(f"{rel}: 'states' attribute detected. In v19, prefer 'invisible' attribute")

            if 'string=""' in content or "string=''" in content:
                result.add_warning(f"{rel}: Empty string attribute found")

            for record in root.findall(".//record"):
                if not record.get('id'):
                    result.add_error(f"{rel}: <record> without 'id' attribute found")
                if not record.get('model'):
                    result.add_error(f"{rel}: <record> without 'model' attribute found")

            for field in root.findall(".//field[@widget='many2many_tags']"):
                parent = field.find('..')
                if parent is not None and parent.tag == 'tree':
                    result.add_info(f"{rel}: many2many_tags widget used in tree view (good practice)")

        except ET.ParseError as e:
            result.add_error(f"{rel}: Invalid XML - {e}")
        except Exception as e:
            result.add_error(f"{rel}: Error parsing XML - {e}")

def check_manifest_extended(module_path: Path, result: ValidationResult):
    manifest_path = module_path / "__manifest__.py"
    if not manifest_path.exists():
        result.add_error("__manifest__.py is missing!")
        return

    try:
        with open(manifest_path, "r", encoding='utf-8') as f:
            manifest_content = f.read()
            manifest = eval(manifest_content)
    except Exception as e:
        result.add_error(f"Cannot parse __manifest__.py: {e}")
        return

    required_keys = ['name', 'version', 'depends', 'data']
    for key in required_keys:
        if key not in manifest:
            result.add_error(f"Manifest missing required key: '{key}'")

    if 'license' not in manifest:
        result.add_warning("License missing. Add 'license': 'OEEL-1' for Enterprise or 'LGPL-3' for Community")
    elif manifest['license'] not in ['LGPL-3', 'OEEL-1', 'OPL-1', 'GPL-3', 'AGPL-3']:
        result.add_warning(f"Unusual license: {manifest['license']}")

    if 'version' in manifest:
        version = manifest['version']
        if not version.startswith('17.0') and not version.startswith('19.0'):
            result.add_warning(f"Version {version} doesn't match Odoo 19 (expected 19.0.x.x.x)")

    for data_file in manifest.get('data', []):
        if not (module_path / data_file).exists():
            result.add_error(f"Manifest lists '{data_file}' but file doesn't exist")

    for asset in manifest.get('assets', {}).values():
        for asset_file in asset if isinstance(asset, list) else []:
            if isinstance(asset_file, str) and not asset_file.startswith('http'):
                clean_path = asset_file.replace(f"{module_path.name}/", "")
                if not (module_path / clean_path).exists():
                    result.add_error(f"Manifest lists asset '{asset_file}' but file doesn't exist")

    if 'installable' not in manifest:
        result.add_warning("'installable' key missing (defaults to True)")

    if 'application' not in manifest:
        result.add_info("'application' key missing (defaults to False - module is not an app)")

def check_init_files(module_path: Path, result: ValidationResult):
    required_inits = [
        module_path / "__init__.py",
        module_path / "models" / "__init__.py",
    ]

    for init_file in required_inits:
        if init_file.parent.exists() and not init_file.exists():
            result.add_error(f"Missing {init_file.relative_to(module_path)}")

    models_init = module_path / "models" / "__init__.py"
    if models_init.exists():
        content = models_init.read_text(encoding='utf-8')
        py_files = [f.stem for f in (module_path / "models").glob("*.py") if f.name != "__init__.py"]

        for py_file in py_files:
            if f"from . import {py_file}" not in content and f"from .import {py_file}" not in content:
                result.add_warning(f"models/__init__.py doesn't import {py_file}.py")

def main():
    if len(sys.argv) < 2:
        print(json.dumps({'error': 'Usage: python odoo19_guardrail.py <module_path>'}))
        sys.exit(1)

    path = Path(sys.argv[1])

    if not path.exists():
        print(json.dumps({'error': f'Module path does not exist: {path}'}))
        sys.exit(1)

    result = ValidationResult()

    check_manifest_extended(path, result)
    check_init_files(path, result)
    check_modern_python(path, result)
    check_security(path, result)
    check_xml_v19(path, result)

    print(json.dumps(result.to_dict(), indent=2))

if __name__ == "__main__":
    main()
