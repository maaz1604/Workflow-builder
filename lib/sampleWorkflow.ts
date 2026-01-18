import { Node, Edge } from 'reactflow';

export const sampleWorkflow = {
  name: 'Product Marketing Kit Generator',
  description: 'Demonstrates all 6 node types with parallel execution and convergence point',
  nodes: [
    // Branch A: Image Processing + Product Description
    {
      id: 'upload-image-1',
      type: 'uploadImage',
      position: { x: 100, y: 100 },
      data: {
        label: 'Upload Image',
        hasInput: false,
        hasOutput: true,
      },
    },
    {
      id: 'crop-image-1',
      type: 'cropImage',
      position: { x: 420, y: 100 },
      data: {
        label: 'Crop Image',
        width: 80,
        height: 80,
        position: 'center',
        hasInput: true,
        hasOutput: true,
      },
    },
    {
      id: 'text-1',
      type: 'text',
      position: { x: 100, y: 280 },
      data: {
        label: 'Text Node #1 (System Prompt)',
        text: 'You are a professional marketing copywriter. Generate a compelling one-paragraph product description.',
        hasInput: false,
        hasOutput: true,
      },
    },
    {
      id: 'text-2',
      type: 'text',
      position: { x: 100, y: 440 },
      data: {
        label: 'Text Node #2 (Product Details)',
        text: 'Product: Wireless Bluetooth Headphones. Features: Noise cancellation, 30-hour battery, foldable design.',
        hasInput: false,
        hasOutput: true,
      },
    },
    {
      id: 'llm-1',
      type: 'llm',
      position: { x: 420, y: 340 },
      data: {
        label: 'LLM Node #1',
        systemPrompt: '',
        model: 'gemini-pro-vision',
        visionEnabled: true,
        hasInput: true,
        hasOutput: true,
      },
    },
    
    // Branch B: Video Frame Extraction
    {
      id: 'upload-video-1',
      type: 'uploadVideo',
      position: { x: 100, y: 600 },
      data: {
        label: 'Upload Video',
        hasInput: false,
        hasOutput: true,
      },
    },
    {
      id: 'extract-frame-1',
      type: 'extractFrame',
      position: { x: 420, y: 600 },
      data: {
        label: 'Extract Frame from Video',
        timestamp: '50%',
        hasInput: true,
        hasOutput: true,
      },
    },
    
    // Convergence Point: Final Marketing Summary
    {
      id: 'llm-2',
      type: 'llm',
      position: { x: 740, y: 400 },
      data: {
        label: 'LLM Node #2 (Final Marketing Summary)',
        systemPrompt: 'You are a social media manager. Create a tweet-length marketing post based on the product image and video frame.',
        model: 'gemini-pro-vision',
        visionEnabled: true,
        hasInput: true,
        hasOutput: true,
      },
    },
  ] as Node[],
  edges: [
    // Branch A connections
    { id: 'e1', source: 'upload-image-1', target: 'crop-image-1', animated: true },
    { id: 'e2', source: 'crop-image-1', target: 'llm-1', animated: true },
    { id: 'e3', source: 'text-1', target: 'llm-1', animated: true },
    { id: 'e4', source: 'text-2', target: 'llm-1', animated: true },
    
    // Branch B connections
    { id: 'e5', source: 'upload-video-1', target: 'extract-frame-1', animated: true },
    
    // Convergence connections
    { id: 'e6', source: 'llm-1', target: 'llm-2', animated: true },
    { id: 'e7', source: 'crop-image-1', target: 'llm-2', animated: true },
    { id: 'e8', source: 'extract-frame-1', target: 'llm-2', animated: true },
  ] as Edge[],
};
