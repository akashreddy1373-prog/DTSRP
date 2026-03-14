// pipeline.service.js
const NodeCache = require('node-cache');
const pipelineCache = new NodeCache({ stdTTL: 3600 });

// Simulated Generation Pipeline logic
// Step 1: Identify Category (2s)
// Step 2: Retrieve Components (2s)
// Step 3: Generate Script (3s)
// Step 4: Animate 3D Sequence (4s)
// Step 5: Synthesize Voice (3s)

const PIPELINE_DURATION_MS = 14000;

class PipelineService {
    
    startGeneration(objectName) {
        const key = `gen_${objectName.toLowerCase()}`;
        if (pipelineCache.has(key)) return;

        const generationJob = {
            objectName,
            status: 'generating',
            startTime: Date.now(),
            pipelineStep: 1,
            message: 'Identifying Category...',
            result: null
        };

        pipelineCache.set(key, generationJob);
    }

    checkStatus(objectName) {
        const key = `gen_${objectName.toLowerCase()}`;
        const job = pipelineCache.get(key);

        if (!job) {
            return { status: 'not_found' };
        }

        const elapsed = Date.now() - job.startTime;

        if (elapsed < 2000) {
            job.pipelineStep = 1;
            job.message = 'Identifying Category...';
        } else if (elapsed < 4000) {
            job.pipelineStep = 2;
            job.message = 'Retrieving Structured Data & Components...';
        } else if (elapsed < 7000) {
            job.pipelineStep = 3;
            job.message = 'Generating Educational Script...';
        } else if (elapsed < 11000) {
            job.pipelineStep = 4;
            job.message = 'Animating 3D Sequence...';
        } else if (elapsed < PIPELINE_DURATION_MS) {
            job.pipelineStep = 5;
            job.message = 'Synthesizing Narration Voiceover...';
        } else {
            job.status = 'complete';
            job.message = 'Generation Complete.';
            job.pipelineStep = 6;
            job.result = this._generateMockResult(objectName);
        }

        pipelineCache.set(key, job);
        return job;
    }

    _generateMockResult(objectName) {
        // Fallback generated data structure after pipeline completes
        return {
            objectName: objectName,
            category: "Generated Concept",
            modelURL: null, // Forces the fallback 3D Box in the UI
            videoURL: null, // Forces the "Generating educational animation..." fallback or normal text in UI
            description: `Generated educational script for ${objectName}. This concept deals with complex structural elements that govern its primary functions.`,
            layers: [
                { layerName: 'Core Structure', layerDescription: 'The central foundation.' },
                { layerName: 'Outer Layer', layerDescription: 'The boundary casing.' }
            ]
        };
    }
}

module.exports = new PipelineService();
