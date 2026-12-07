const request = require('supertest');
const app = require('../src/app');

describe('CircleCI Docker Pipeline API', () => {
    test('GET / returns application information and version', async () => {
        const response = await request(app).get('/');

        expect(response.status).toBe(200);
        expect(response.body.name).toBe('circleci-docker-pipeline');
        expect(response.body.version).toBeDefined();
        expect(response.body.status).toBe('running');
    });

    test('GET /health returns healthy status', async () => {
        const response = await request(app).get('/health');

        expect(response.status).toBe(200);
        expect(response.body).toEqual({
            status: 'healthy'
        });
    });

    test('Unknown routes return 404', async () => {
        const response = await request(app).get('/unknown');

        expect(response.status).toBe(404);
        expect(response.body.error).toBe('Not Found');
    });
});
