const express = require('express');
const router = express.Router();

// Check availability of subdomain
router.get('/check/:subdomain', (req, res) => {
    const { subdomain } = req.params;
    // In production, check against DB to see if subdomain taken
    // Mock: If subdomain is "taken", simulate collision
    if (subdomain === 'taken') {
        return res.json({ available: false });
    }
    return res.json({ available: true });
});

// Deploy a project
router.post('/:projectId', async (req, res) => {
    try {
        const { subdomain } = req.body;
        const { projectId } = req.params;

        if (!subdomain) {
            return res.status(400).json({ error: 'Subdomain required' });
        }

        // Validate subdomain format
        if (!/^[a-z0-9-]+$/.test(subdomain)) {
            return res.status(400).json({ error: 'Subdomain must be lowercase alphanumeric with dashes' });
        }

        // In production: build & deploy the project container
        // 1. Build the project in the container
        // 2. Expose on a port
        // 3. Configure nginx wildcard to route subdomain.indus.dev → container port
        // 4. Store deployment info in database

        const deployUrl = `https://${subdomain}.indus.dev`;

        console.log(`Deploying project ${projectId} to ${deployUrl}`);

        // Simulate deployment delay
        await new Promise(resolve => setTimeout(resolve, 2000));

        res.json({
            success: true,
            url: deployUrl,
            deployment: {
                id: `deploy_${Date.now()}`,
                projectId,
                subdomain,
                url: deployUrl,
                status: 'live',
                createdAt: new Date().toISOString(),
            },
        });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Get deployment status
router.get('/:projectId', (req, res) => {
    res.json({
        deployments: [],
        message: 'No active deployments',
    });
});

module.exports = router;
