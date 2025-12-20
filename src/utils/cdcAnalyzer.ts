import { CDCData } from '../types/cdc';

export function analyzeCDCDocument(text: string): Partial<CDCData> {
  const cleanedText = cleanText(text);
  const lines = cleanedText.split('\n').filter(line => line.trim());

  const cdcData: Partial<CDCData> = {
    odoo_version: extractOdooVersion(cleanedText),
    project_name: extractProjectName(cleanedText),
    client_name: extractClientName(cleanedText),
    owner_direction: extractOwnerDirection(cleanedText),
    context: extractContext(cleanedText),
    business_issues: extractBusinessIssues(cleanedText),
    current_limits: extractCurrentLimits(cleanedText),
    main_objective: extractMainObjective(cleanedText),
    specific_objectives: extractSpecificObjectives(cleanedText),
    kpi_list: extractKPIs(cleanedText),
    standard_modules: extractStandardModules(cleanedText),
    custom_modules: extractCustomModules(cleanedText),
    business_processes: extractBusinessProcesses(cleanedText),
    user_roles: extractUserRoles(cleanedText),
    hosting_type: extractHostingType(cleanedText),
    env_production: extractEnvironment(cleanedText, 'production'),
    env_recette: extractEnvironment(cleanedText, 'recette'),
    env_dev: extractEnvironment(cleanedText, 'développement'),
    integrations: extractIntegrations(cleanedText),
    compliance: extractCompliance(cleanedText),
    concurrent_users: extractConcurrentUsers(cleanedText),
    data_volume: extractDataVolume(cleanedText),
    response_time: extractResponseTime(cleanedText),
    maintenance_windows: extractMaintenanceWindows(cleanedText),
    data_sources: extractDataSources(cleanedText),
    reporting_needs: extractReportingNeeds(cleanedText),
    direction_kpis: extractDirectionKPIs(cleanedText),
    sponsor: extractSponsor(cleanedText),
    moa: extractMOA(cleanedText),
    moe: extractMOE(cleanedText),
    integrator: extractIntegrator(cleanedText),
    methodology: extractMethodology(cleanedText),
    planning: extractPlanning(cleanedText),
    acceptance_criteria: extractAcceptanceCriteria(cleanedText),
    training: extractTraining(cleanedText),
    support: extractSupport(cleanedText),
    version: '1.0',
    status: 'draft'
  };

  return cdcData;
}

function cleanText(text: string): string {
  return text
    .replace(/\r\n/g, '\n')
    .replace(/\t/g, ' ')
    .trim();
}

function extractOdooVersion(text: string): '17.0' | '18.0' | '19.0' {
  const versionPatterns = [
    /odoo\s*(?:version\s*)?(?:v\s*)?(\d+(?:\.\d+)?)/gi,
    /version\s*(?:odoo\s*)?(\d+(?:\.\d+)?)/gi,
  ];

  for (const pattern of versionPatterns) {
    const match = text.match(pattern);
    if (match) {
      const versionStr = match[0].match(/(\d+)/)?.[0];
      if (versionStr === '19' || versionStr === '18' || versionStr === '17') {
        return `${versionStr}.0` as '17.0' | '18.0' | '19.0';
      }
    }
  }

  return '19.0';
}

function extractProjectName(text: string): string {
  const patterns = [
    /(?:nom du projet|project name|intitulé du projet)[:\s]*([^\n]+)/i,
    /(?:projet)[:\s]*([^\n]{10,100})/i,
  ];

  return extractFirstMatch(patterns, text) || 'Projet Odoo';
}

function extractClientName(text: string): string {
  const patterns = [
    /(?:client|organisation|entreprise|société)[:\s]*([^\n]+)/i,
    /(?:nom du client)[:\s]*([^\n]+)/i,
  ];

  return extractFirstMatch(patterns, text) || '';
}

function extractOwnerDirection(text: string): string {
  const patterns = [
    /(?:direction porteuse|direction maîtrise d'ouvrage|moa)[:\s]*([^\n]+)/i,
    /(?:responsable\s*moa)[:\s]*([^\n]+)/i,
  ];

  return extractFirstMatch(patterns, text) || '';
}

function extractContext(text: string): string {
  const patterns = [
    /(?:contexte|context)[:\s]*([^\n]{20,500})/i,
    /(?:introduction|présentation)[:\s]*([^\n]{20,500})/i,
  ];

  const context = extractFirstMatch(patterns, text);
  if (context) return context;

  const lines = text.split('\n').filter(line => line.trim().length > 20);
  return lines.slice(0, 3).join('\n').substring(0, 500);
}

function extractBusinessIssues(text: string): string {
  const patterns = [
    /(?:enjeux métiers?|business issues?)[:\s]*([^#]+?)(?=\n#|\n\n[A-Z]|$)/is,
    /(?:enjeux)[:\s]*([^#]+?)(?=\n#|\n\n[A-Z]|$)/is,
  ];

  return extractFirstMatch(patterns, text) || '';
}

function extractCurrentLimits(text: string): string {
  const patterns = [
    /(?:limites?|problèmes?|contraintes?)[:\s]+(?:de l'existant|actuell?es?)[:\s]*([^#]+?)(?=\n#|\n\n[A-Z]|$)/is,
    /(?:existant)[:\s]*([^#]+?)(?=\n#|\n\n[A-Z]|$)/is,
  ];

  return extractFirstMatch(patterns, text) || '';
}

function extractMainObjective(text: string): string {
  const patterns = [
    /(?:objectif général|objectif principal|main objective)[:\s]*([^\n]{20,300})/i,
  ];

  return extractFirstMatch(patterns, text) || '';
}

function extractSpecificObjectives(text: string): string {
  const patterns = [
    /(?:objectifs spécifiques|specific objectives)[:\s]*([^#]+?)(?=\n#|\n\n[A-Z]|$)/is,
  ];

  return extractFirstMatch(patterns, text) || '';
}

function extractKPIs(text: string): string {
  const patterns = [
    /(?:kpis?|indicateurs?)[:\s]+(?:de succès|clés)?[:\s]*([^#]+?)(?=\n#|\n\n[A-Z]|$)/is,
  ];

  return extractFirstMatch(patterns, text) || '';
}

function extractStandardModules(text: string): string {
  const patterns = [
    /(?:modules? standards?|standard modules?)[:\s]*([^#]+?)(?=\n#|\n\n[A-Z]|$)/is,
  ];

  return extractFirstMatch(patterns, text) || '';
}

function extractCustomModules(text: string): string {
  const patterns = [
    /(?:modules? spécifiques?|modules? personnalisés?|custom modules?)[:\s]*([^#]+?)(?=\n#|\n\n[A-Z]|$)/is,
    /(?:modules? à développer)[:\s]*([^#]+?)(?=\n#|\n\n[A-Z]|$)/is,
  ];

  return extractFirstMatch(patterns, text) || '';
}

function extractBusinessProcesses(text: string): string {
  const patterns = [
    /(?:processus métiers?|business processes?)[:\s]*([^#]+?)(?=\n#|\n\n[A-Z]|$)/is,
  ];

  return extractFirstMatch(patterns, text) || '';
}

function extractUserRoles(text: string): string {
  const patterns = [
    /(?:rôles? utilisateurs?|user roles?|profils?)[:\s]*([^#]+?)(?=\n#|\n\n[A-Z]|$)/is,
  ];

  return extractFirstMatch(patterns, text) || '';
}

function extractHostingType(text: string): string {
  const hostingTypes = ['cloud privé', 'on-premise', 'cloud public', 'hybride', 'saas'];
  const lowerText = text.toLowerCase();

  for (const type of hostingTypes) {
    if (lowerText.includes(type)) {
      return type.charAt(0).toUpperCase() + type.slice(1);
    }
  }

  return 'Cloud privé souverain';
}

function extractEnvironment(text: string, envType: string): string {
  const patterns = [
    new RegExp(`(?:environnement|env)[:\\s]+(?:de\\s+)?${envType}[:\\s]*([^#]+?)(?=\\n#|\\n\\n[A-Z]|$)`, 'is'),
  ];

  return extractFirstMatch(patterns, text) || '';
}

function extractIntegrations(text: string): string {
  const patterns = [
    /(?:intégrations?|interfaces?|api)[:\s]*([^#]+?)(?=\n#|\n\n[A-Z]|$)/is,
  ];

  return extractFirstMatch(patterns, text) || '';
}

function extractCompliance(text: string): string {
  const patterns = [
    /(?:conformité|compliance|rgpd|réglementaire)[:\s]*([^#]+?)(?=\n#|\n\n[A-Z]|$)/is,
    /(?:sécurité|security)[:\s]*([^#]+?)(?=\n#|\n\n[A-Z]|$)/is,
  ];

  return extractFirstMatch(patterns, text) || '';
}

function extractConcurrentUsers(text: string): string {
  const patterns = [
    /(\d+(?:-\d+)?)\s*utilisateurs?\s*(?:simultanés?|concurrents?)/i,
    /(?:utilisateurs?\s*(?:simultanés?|concurrents?))[:\s]*(\d+(?:-\d+)?)/i,
  ];

  const match = extractFirstMatch(patterns, text);
  if (match) {
    const num = parseInt(match.replace(/\D/g, ''));
    if (num < 10) return '1-10';
    if (num < 50) return '10-50';
    if (num < 100) return '50-100';
    if (num < 200) return '100-200';
    if (num < 500) return '200-500';
    return '500+';
  }

  return '50-100';
}

function extractDataVolume(text: string): string {
  const patterns = [
    /(?:volume de données?|data volume)[:\s]*([^\n]+)/i,
  ];

  return extractFirstMatch(patterns, text) || '';
}

function extractResponseTime(text: string): string {
  const patterns = [
    /(?:temps de réponse|response time)[:\s]*([^\n]+)/i,
    /(?:performance)[:\s]*([^\n]{10,100})/i,
  ];

  return extractFirstMatch(patterns, text) || '< 3 secondes';
}

function extractMaintenanceWindows(text: string): string {
  const patterns = [
    /(?:plages? de maintenance|maintenance windows?)[:\s]*([^\n]+)/i,
  ];

  return extractFirstMatch(patterns, text) || '';
}

function extractDataSources(text: string): string {
  const patterns = [
    /(?:sources? de données?|data sources?|migration)[:\s]*([^#]+?)(?=\n#|\n\n[A-Z]|$)/is,
  ];

  return extractFirstMatch(patterns, text) || '';
}

function extractReportingNeeds(text: string): string {
  const patterns = [
    /(?:besoins? de reporting|reporting needs?|tableaux? de bord)[:\s]*([^#]+?)(?=\n#|\n\n[A-Z]|$)/is,
  ];

  return extractFirstMatch(patterns, text) || '';
}

function extractDirectionKPIs(text: string): string {
  const patterns = [
    /(?:indicateurs? pour les directions?|direction kpis?)[:\s]*([^#]+?)(?=\n#|\n\n[A-Z]|$)/is,
  ];

  return extractFirstMatch(patterns, text) || '';
}

function extractSponsor(text: string): string {
  const patterns = [
    /(?:sponsor|commanditaire)[:\s]*([^\n]+)/i,
  ];

  return extractFirstMatch(patterns, text) || '';
}

function extractMOA(text: string): string {
  const patterns = [
    /(?:moa|maîtrise d'ouvrage|responsable moa)[:\s]*([^\n]+)/i,
  ];

  return extractFirstMatch(patterns, text) || '';
}

function extractMOE(text: string): string {
  const patterns = [
    /(?:moe|maîtrise d'œuvre|responsable moe)[:\s]*([^\n]+)/i,
  ];

  return extractFirstMatch(patterns, text) || '';
}

function extractIntegrator(text: string): string {
  const patterns = [
    /(?:intégrateur|prestataire|integrator)[:\s]*([^\n]+)/i,
  ];

  return extractFirstMatch(patterns, text) || '';
}

function extractMethodology(text: string): string {
  const patterns = [
    /(?:méthodologie|methodology|méthode)[:\s]*([^\n]{20,200})/i,
  ];

  return extractFirstMatch(patterns, text) || '';
}

function extractPlanning(text: string): string {
  const patterns = [
    /(?:planning|macro-planning|calendrier)[:\s]*([^#]+?)(?=\n#|\n\n[A-Z]|$)/is,
  ];

  return extractFirstMatch(patterns, text) || '';
}

function extractAcceptanceCriteria(text: string): string {
  const patterns = [
    /(?:critères? d'acceptation|acceptance criteria)[:\s]*([^#]+?)(?=\n#|\n\n[A-Z]|$)/is,
  ];

  return extractFirstMatch(patterns, text) || '';
}

function extractTraining(text: string): string {
  const patterns = [
    /(?:formation|training)[:\s]*([^#]+?)(?=\n#|\n\n[A-Z]|$)/is,
  ];

  return extractFirstMatch(patterns, text) || '';
}

function extractSupport(text: string): string {
  const patterns = [
    /(?:support|maintenance)[:\s]*([^#]+?)(?=\n#|\n\n[A-Z]|$)/is,
  ];

  return extractFirstMatch(patterns, text) || '';
}

function extractFirstMatch(patterns: RegExp[], text: string): string {
  for (const pattern of patterns) {
    const match = text.match(pattern);
    if (match && match[1]) {
      return match[1].trim().substring(0, 1000);
    }
  }
  return '';
}
