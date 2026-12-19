$ErrorActionPreference = 'Stop'
$codexHome = if ($env:CODEX_HOME) { $env:CODEX_HOME } else { Join-Path $HOME '.codex' }
$installer = Join-Path $codexHome 'skills/.system/skill-installer/scripts/install-skill-from-github.py'
$destination = Join-Path $PSScriptRoot 'skills'

function Install-PortfolioSkills($repository, $revision, $directory, $names) {
    $paths = foreach ($name in $names) {
        $folder = Join-Path $destination $name
        if (!(Test-Path -LiteralPath $folder)) {
            "$directory/$name"
        } elseif (!(Test-Path -LiteralPath "$folder/SKILL.md" -PathType Leaf)) {
            throw "Incomplete skill at $folder"
        }
    }
    if ($paths) {
        python $installer --repo $repository --ref $revision --dest $destination --path $paths
        if ($LASTEXITCODE -ne 0) { throw "Skill installation failed for $repository" }
    }
}

Install-PortfolioSkills 'addyosmani/web-quality-skills' 'afa8da942115f2961fdbfa80807ea0b232ff6c00' 'skills' @(
    'accessibility', 'best-practices', 'core-web-vitals', 'performance', 'seo', 'web-quality-audit'
)
Install-PortfolioSkills 'coreyhaines31/marketingskills' '90606af73c0848bc7d86e011a2e305c83961e0b3' 'skills' @(
    'seo-audit', 'schema', 'site-architecture', 'ai-seo', 'cro', 'copywriting', 'copy-editing',
    'content-strategy', 'conversion-tracking', 'marketing-psychology', 'customer-research',
    'product-marketing', 'offers', 'ab-testing'
)
Install-PortfolioSkills 'anthropics/skills' 'c82f95bc9d46711013adb11f692bcd915f559ce0' 'skills' @('frontend-design')
Install-PortfolioSkills 'openai/skills' '49f948faa9258a0c61caceaf225e179651397431' 'skills/.curated' @(
    'playwright', 'security-best-practices'
)
