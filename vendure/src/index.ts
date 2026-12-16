import { bootstrap, runMigrations } from '@vendure/core';
import { config } from './vendure-config';

runMigrations(config)
    .then(() => bootstrap(config))
    .catch(err => {
        console.log(err);
        // Exit, so that the platform restarts the process (and shows the deploy failed).
        process.exit(1);
    });
