import { bootstrapWorker } from '@vendure/core';
import { config } from './vendure-config';

bootstrapWorker(config)
    .then(worker => worker.startJobQueue())
    // A health check on $PORT, so the platform can tell the worker is up (like the server's /health).
    .then(worker => worker.startHealthCheckServer({ port: Number(process.env.PORT) || 8080, hostname: '0.0.0.0', route: '/health' }))
    .catch(err => {
        console.log(err);
        // Exit, so that the platform restarts the process (and shows the deploy failed).
        process.exit(1);
    });
