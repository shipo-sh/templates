import { bootstrapWorker } from '@vendure/core';
import { config } from './vendure-config';

bootstrapWorker(config)
    .then(worker => worker.startJobQueue())
    .catch(err => {
        console.log(err);
        // Exit, so that the platform restarts the process (and shows the deploy failed).
        process.exit(1);
    });
