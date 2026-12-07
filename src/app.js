const http = require('node:http');
const { version } = require('../package.json');

function app(req, res) {
    res.setHeader('Content-Type', 'application/json');

    if (req.method === 'GET' && req.url === '/') {
        res.writeHead(200);
        return res.end(JSON.stringify({
            name: 'circleci-docker-pipeline',
            version,
            status: 'running'
        }));
    }

    if (req.method === 'GET' && req.url === '/health') {
        res.writeHead(200);
        return res.end(JSON.stringify({
            status: 'healthy'
        }));
    }

    res.writeHead(404);
    res.end(JSON.stringify({
        error: 'Not Found'
    }));
}

module.exports = app;
