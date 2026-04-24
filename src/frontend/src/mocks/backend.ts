import type { backendInterface, GradeLevel, Subject, UserRole } from "../backend";

export const mockBackend: backendInterface = {
  _immutableObjectStorageBlobsAreLive: async (_blobs) => [],
  _immutableObjectStorageBlobsToDelete: async () => [],
  _immutableObjectStorageConfirmBlobDeletion: async (_blobs) => undefined,
  _immutableObjectStorageCreateCertificate: async (_key) => ({ method: "", blob_hash: "" }),
  _immutableObjectStorageRefillCashier: async (_info) => ({}),
  _immutableObjectStorageUpdateGatewayPrincipals: async () => undefined,
  _initializeAccessControl: async () => undefined,

  assignCallerUserRole: async (_user, _role) => undefined,

  deleteDiagram: async (_diagramId) => true,
  deleteMaterial: async (_materialId) => true,
  deleteProblem: async (_problemId) => true,

  generateDiagram: async (_request) => ({
    imageUrl: "https://placehold.co/400x300?text=Diagram",
    diagramId: BigInt(1),
  }),

  generateStudyMaterial: async (_request) => ({
    studyGuideText: "This is a sample study guide for the given topic.",
    materialId: BigInt(1),
    flashcards: [
      { term: "Newton's First Law", definition: "An object at rest stays at rest unless acted upon by a net force." },
      { term: "Newton's Second Law", definition: "F = ma" },
    ],
  }),

  getCallerUserProfile: async () => ({
    displayName: "Alex",
    totalProblemsSolved: BigInt(12),
    totalDiagramsCreated: BigInt(4),
    totalStudyGuidesCreated: BigInt(7),
  }),

  getCallerUserRole: async () => "user" as unknown as UserRole,

  getDiagram: async (_diagramId) => ({
    id: BigInt(1),
    subject: "physics" as unknown as Subject,
    ownerId: {} as any,
    createdAt: BigInt(Date.now()),
    description: "Circuit diagram for Physics II",
    imageUrl: "https://placehold.co/400x300?text=Circuit+Diagram",
    gradeLevel: "college" as unknown as GradeLevel,
  }),

  getMaterial: async (_materialId) => ({
    id: BigInt(1),
    subject: "physics" as unknown as Subject,
    ownerId: {} as any,
    createdAt: BigInt(Date.now()),
    studyGuideText: "A comprehensive guide to dynamics and kinematics.",
    sourceText: "Dynamics notes from lecture slides.",
    flashcards: [
      { term: "Velocity", definition: "Rate of change of position" },
      { term: "Acceleration", definition: "Rate of change of velocity" },
    ],
  }),

  getProblem: async (_problemId) => ({
    id: BigInt(1),
    subject: "math" as unknown as Subject,
    ownerId: {} as any,
    problemText: "Integrate the function: ∫ (3x² + 5) / (x³ + 5x − 7) dx",
    createdAt: BigInt(Date.now()),
    steps: [
      { stepNumber: BigInt(1), description: "Identify the substitution", explanation: "Let u = x³ + 5x − 7, then du = (3x² + 5) dx" },
      { stepNumber: BigInt(2), description: "Substitute", explanation: "∫ du/u = ln|u| + C" },
      { stepNumber: BigInt(3), description: "Back-substitute", explanation: "ln|x³ + 5x − 7| + C" },
    ],
    solutionText: "ln|x³ + 5x − 7| + C",
  }),

  getUserDiagrams: async () => [
    {
      id: BigInt(1),
      subject: "physics" as unknown as Subject,
      ownerId: {} as any,
      createdAt: BigInt(Date.now()),
      description: "Series-parallel circuit",
      imageUrl: "https://placehold.co/400x300?text=Circuit",
      gradeLevel: "college" as unknown as GradeLevel,
    },
    {
      id: BigInt(2),
      subject: "biology" as unknown as Subject,
      ownerId: {} as any,
      createdAt: BigInt(Date.now()),
      description: "Cell structure overview",
      imageUrl: "https://placehold.co/400x300?text=Cell+Structure",
      gradeLevel: "highSchool" as unknown as GradeLevel,
    },
  ],

  getUserMaterials: async () => [
    {
      id: BigInt(1),
      subject: "physics" as unknown as Subject,
      ownerId: {} as any,
      createdAt: BigInt(Date.now()),
      studyGuideText: "A comprehensive guide to dynamics and kinematics.",
      sourceText: "Dynamics notes from lecture slides.",
      flashcards: [
        { term: "Velocity", definition: "Rate of change of position" },
        { term: "Acceleration", definition: "Rate of change of velocity" },
      ],
    },
  ],

  getUserProblems: async () => [
    {
      id: BigInt(1),
      subject: "math" as unknown as Subject,
      ownerId: {} as any,
      problemText: "Integrate the function: ∫ (3x² + 5) / (x³ + 5x − 7) dx",
      createdAt: BigInt(Date.now()),
      steps: [
        { stepNumber: BigInt(1), description: "Identify the substitution", explanation: "Let u = x³ + 5x − 7, then du = (3x² + 5) dx" },
      ],
      solutionText: "ln|x³ + 5x − 7| + C",
    },
  ],

  getUserProfile: async (_user) => ({
    displayName: "Alex",
    totalProblemsSolved: BigInt(12),
    totalDiagramsCreated: BigInt(4),
    totalStudyGuidesCreated: BigInt(7),
  }),

  isCallerAdmin: async () => false,

  saveCallerUserProfile: async (_displayName) => undefined,

  solveProblem: async (_request) => ({
    problemId: BigInt(2),
    steps: [
      { stepNumber: BigInt(1), description: "Define variables", explanation: "Identify known and unknown quantities." },
      { stepNumber: BigInt(2), description: "Apply formula", explanation: "Use the appropriate formula." },
      { stepNumber: BigInt(3), description: "Solve", explanation: "Compute the result." },
    ],
    solutionText: "The answer is computed step-by-step above.",
  }),

  transform: async (_input) => ({
    status: BigInt(200),
    body: new Uint8Array(),
    headers: [],
  }),

  transformDiagram: async (_input) => ({
    status: BigInt(200),
    body: new Uint8Array(),
    headers: [],
  }),

  transformMaterials: async (_input) => ({
    status: BigInt(200),
    body: new Uint8Array(),
    headers: [],
  }),
};
