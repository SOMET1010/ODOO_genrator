export interface ArticleTemplate {
  id: string;
  name: string;
  description: string;
  category: string;
  content: string;
  tags: string[];
}

export const articleTemplates: ArticleTemplate[] = [
  {
    id: 'tutorial',
    name: 'Tutorial',
    description: 'Step-by-step guide for learning a new concept',
    category: 'Tutorials',
    tags: ['beginner'],
    content: `# Tutorial Title

## Overview
Brief description of what readers will learn.

## Prerequisites
- Prerequisite 1
- Prerequisite 2

## Step 1: Getting Started
Detailed explanation of the first step.

\`\`\`python
# Code example
def example():
    pass
\`\`\`

## Step 2: Implementation
Continue with the next step.

## Step 3: Testing
How to verify everything works.

## Conclusion
Summary of what was covered.

## Next Steps
- What to learn next
- Additional resources
`
  },
  {
    id: 'howto',
    name: 'How-To Guide',
    description: 'Quick guide to accomplish a specific task',
    category: 'Tutorials',
    tags: ['beginner'],
    content: `# How to [Task Name]

## Goal
What you'll accomplish by following this guide.

## Quick Steps
1. First action
2. Second action
3. Third action

## Detailed Instructions

### Step 1
Explanation with code examples.

### Step 2
Continue with details.

### Step 3
Final step.

## Troubleshooting
Common issues and solutions.

## Related Articles
- Link to related content
`
  },
  {
    id: 'troubleshooting',
    name: 'Troubleshooting Guide',
    description: 'Help users solve common problems',
    category: 'Troubleshooting',
    tags: ['advanced'],
    content: `# Troubleshooting: [Problem Name]

## Problem Description
Clear description of the issue.

## Symptoms
- Symptom 1
- Symptom 2

## Possible Causes
1. Cause 1
2. Cause 2

## Solution 1: [Quick Fix]
\`\`\`python
# Code to fix the issue
\`\`\`

## Solution 2: [Alternative Approach]
Alternative solution if the first doesn't work.

## Prevention
How to avoid this issue in the future.

## Still Having Issues?
How to get additional help.
`
  },
  {
    id: 'api-reference',
    name: 'API Reference',
    description: 'Technical documentation for an API or function',
    category: 'API Reference',
    tags: ['advanced', 'python'],
    content: `# API Reference: [Function/Class Name]

## Description
What this API does.

## Syntax
\`\`\`python
def function_name(param1: type, param2: type) -> return_type:
    pass
\`\`\`

## Parameters
- **param1** (type): Description
- **param2** (type): Description

## Returns
Description of return value.

## Exceptions
- **ExceptionType**: When this occurs

## Examples

### Basic Usage
\`\`\`python
result = function_name(value1, value2)
\`\`\`

### Advanced Usage
\`\`\`python
# More complex example
\`\`\`

## See Also
- Related functions
- Related documentation
`
  },
  {
    id: 'best-practice',
    name: 'Best Practice',
    description: 'Recommended approach for a common scenario',
    category: 'Best Practices',
    tags: ['advanced'],
    content: `# Best Practice: [Topic Name]

## Overview
Why this best practice matters.

## The Problem
What issues this practice solves.

## Recommended Approach

### Do This ✓
\`\`\`python
# Good example
def good_practice():
    # Proper implementation
    pass
\`\`\`

### Not This ✗
\`\`\`python
# Bad example
def bad_practice():
    # What to avoid
    pass
\`\`\`

## Benefits
- Benefit 1
- Benefit 2

## When to Use
Scenarios where this practice applies.

## Exceptions
Cases where you might deviate from this practice.

## Additional Resources
- Reference 1
- Reference 2
`
  },
  {
    id: 'faq',
    name: 'FAQ Article',
    description: 'Frequently asked questions about a topic',
    category: 'FAQs',
    tags: ['beginner'],
    content: `# FAQ: [Topic Name]

## General Questions

### What is [Topic]?
Answer to the question.

### Why should I use [Topic]?
Explanation of benefits.

### How do I get started?
Quick start guide.

## Technical Questions

### How do I [specific task]?
Detailed answer with code examples.

\`\`\`python
# Example code
\`\`\`

### What are the limitations?
Known limitations and workarounds.

### Can I [do something specific]?
Answer with examples if applicable.

## Troubleshooting

### Why am I getting [error]?
Common causes and solutions.

### The feature isn't working as expected
Debugging steps.

## Additional Help
Where to find more information or support.
`
  },
  {
    id: 'getting-started',
    name: 'Getting Started',
    description: 'Introduction guide for beginners',
    category: 'Getting Started',
    tags: ['beginner'],
    content: `# Getting Started with [Topic]

## Welcome!
Introduction to what this is about.

## What You'll Learn
- Concept 1
- Concept 2
- Concept 3

## Prerequisites
What you need before starting.

## Installation

### Step 1: Setup
\`\`\`bash
# Installation commands
\`\`\`

### Step 2: Configuration
Basic configuration steps.

## Your First Project

### Create a Simple Example
\`\`\`python
# Simple example code
\`\`\`

### Run the Example
How to execute.

### Understanding the Output
What to expect.

## Next Steps
- Tutorial 1
- Tutorial 2
- Advanced guides

## Getting Help
Where to find support.
`
  },
  {
    id: 'migration-guide',
    name: 'Migration Guide',
    description: 'Guide for migrating between versions',
    category: 'Tutorials',
    tags: ['migration', 'advanced'],
    content: `# Migration Guide: [Version X to Version Y]

## Overview
What changed between versions.

## Breaking Changes
- Change 1: Description and impact
- Change 2: Description and impact

## Migration Steps

### Step 1: Backup
\`\`\`bash
# Backup commands
\`\`\`

### Step 2: Update Dependencies
\`\`\`bash
# Update commands
\`\`\`

### Step 3: Code Changes

#### Before (Old Version)
\`\`\`python
# Old code
\`\`\`

#### After (New Version)
\`\`\`python
# New code
\`\`\`

## Testing
How to verify the migration.

## Rollback Plan
If something goes wrong.

## Common Issues
Problems you might encounter.

## Need Help?
Support resources.
`
  }
];

export function getTemplateById(id: string): ArticleTemplate | undefined {
  return articleTemplates.find(t => t.id === id);
}

export function getTemplatesByCategory(category: string): ArticleTemplate[] {
  return articleTemplates.filter(t => t.category === category);
}
