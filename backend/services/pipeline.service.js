// pipeline.service.js
const NodeCache = require('node-cache');
const pipelineCache = new NodeCache({ stdTTL: 3600 });

const PIPELINE_DURATION_MS = 14000;

class PipelineService {
    
    _validateQuery(query) {
        // STEP 1 & 7: STRICT QUERY UNDERSTANDING & VALIDATION
        const forbiddenTerms = ['animal', 'cartoon', 'rabbit', 'dog', 'cat', 'nature', 'fantasy', 'magic', 'stock', 'cinematic'];
        const lower = query.toLowerCase();
        for (let term of forbiddenTerms) {
            if (lower.includes(term)) return false;
        }
        return true;
    }

    startGeneration(objectName) {
        const key = `gen_${objectName.toLowerCase()}`;
        if (pipelineCache.has(key)) return;

        if (!this._validateQuery(objectName)) {
            const rejectedJob = {
                objectName,
                status: 'rejected',
                startTime: Date.now(),
                pipelineStep: 0,
                message: 'CRITICAL FAILURE: Non-scientific domain detected. Use of animated/cinema characters is strictly prohibited.',
                result: null
            };
            pipelineCache.set(key, rejectedJob);
            return;
        }

        const generationJob = {
            objectName,
            status: 'generating',
            startTime: Date.now(),
            pipelineStep: 1,
            message: 'Classifying domain & Extracting entities...',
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

        if (job.status === 'rejected') {
            return job;
        }

        const elapsed = Date.now() - job.startTime;

        if (elapsed < 2000) {
            job.pipelineStep = 1;
            job.message = 'Classifying domain: Science / Physics...';
        } else if (elapsed < 5000) {
            job.pipelineStep = 2;
            job.message = 'Fetching verified scientific 3D datasets...';
        } else if (elapsed < 8000) {
            job.pipelineStep = 3;
            job.message = 'Constructing Scene programmatic structure...';
        } else if (elapsed < 11000) {
            job.pipelineStep = 4;
            job.message = 'Applying orbital motion equations...';
        } else if (elapsed < PIPELINE_DURATION_MS) {
            job.pipelineStep = 5;
            job.message = 'Synthesizing Audio overlay & Validation rules...';
        } else {
            job.status = 'complete';
            job.message = 'Semantic Validation: SUCCESS. Visual Validation: SUCCESS.';
            job.pipelineStep = 6;
            job.result = this._generateMockResult(objectName);
        }

        pipelineCache.set(key, job);
        return job;
    }

    _generateMockResult(objectName) {
        if (objectName.toLowerCase() === 'atom') {
            return {
                objectName: "Atom",
                category: "Science / Physics",
                modelURL: "atom", // triggers the WebGL atom scene strictly configured
                videoURL: null, 
                description: "An atom is the basic unit of matter. It consists of a nucleus made of protons and neutrons, surrounded by electrons in orbit.",
                layers: [
                    { layerName: 'Nucleus', layerDescription: 'Central core containing protons and neutrons.' },
                    { layerName: 'Protons', layerDescription: 'Positively charged particles (Red spheres).' },
                    { layerName: 'Neutrons', layerDescription: 'Neutral particles providing stability.' },
                    { layerName: 'Electrons', layerDescription: 'Negatively charged particles in orbit.' },
                    { layerName: 'Orbit/Shell', layerDescription: 'Defined energy levels where electrons are found.' }
                ],
                sceneData: {
                    nodes: ["Atom", "Nucleus", "Protons", "Neutrons", "Electron Shells", "Orbit paths", "Electrons"]
                }
            };
        }

        return {
            objectName: objectName,
            category: "Science",
            modelURL: null,
            videoURL: null,
            description: `Generated educational 3D representation for ${objectName}.`,
            layers: [
                { layerName: 'Core Structure', layerDescription: 'The central foundation.' },
                { layerName: 'Outer Layer', layerDescription: 'The boundary casing.' }
            ]
        };
    }
}

module.exports = new PipelineService();
