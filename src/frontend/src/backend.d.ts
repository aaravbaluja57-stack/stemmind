import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export type Timestamp = bigint;
export interface TransformationOutput {
    status: bigint;
    body: Uint8Array;
    headers: Array<http_header>;
}
export interface SolveResponse {
    problemId: bigint;
    steps: Array<SolverStep>;
    solutionText: string;
}
export interface GenerateDiagramResponse {
    imageUrl: string;
    diagramId: bigint;
}
export interface GenerateMaterialRequest {
    subject: Subject;
    sourceText: string;
}
export interface Diagram {
    id: bigint;
    subject: Subject;
    ownerId: UserId;
    createdAt: Timestamp;
    description: string;
    imageUrl: string;
    gradeLevel: GradeLevel;
}
export interface http_header {
    value: string;
    name: string;
}
export interface UserProfilePublic {
    displayName: string;
    totalProblemsSolved: bigint;
    totalDiagramsCreated: bigint;
    totalStudyGuidesCreated: bigint;
}
export type UserId = Principal;
export interface http_request_result {
    status: bigint;
    body: Uint8Array;
    headers: Array<http_header>;
}
export interface SolveRequest {
    subject: Subject;
    problemText: string;
}
export interface GenerateDiagramRequest {
    subject: Subject;
    description: string;
    gradeLevel: GradeLevel;
}
export interface TransformationInput {
    context: Uint8Array;
    response: http_request_result;
}
export interface StudyMaterial {
    id: bigint;
    subject: Subject;
    ownerId: UserId;
    createdAt: Timestamp;
    studyGuideText: string;
    sourceText: string;
    flashcards: Array<Flashcard>;
}
export interface Flashcard {
    term: string;
    definition: string;
}
export interface Problem {
    id: bigint;
    subject: Subject;
    ownerId: UserId;
    problemText: string;
    createdAt: Timestamp;
    steps: Array<SolverStep>;
    solutionText: string;
}
export interface GenerateMaterialResponse {
    studyGuideText: string;
    materialId: bigint;
    flashcards: Array<Flashcard>;
}
export interface SolverStep {
    explanation: string;
    description: string;
    stepNumber: bigint;
}
export enum GradeLevel {
    highSchool = "highSchool",
    elementary = "elementary",
    graduate = "graduate",
    middleSchool = "middleSchool",
    college = "college"
}
export enum Subject {
    biology = "biology",
    math = "math",
    chemistry = "chemistry",
    physics = "physics"
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    deleteDiagram(diagramId: bigint): Promise<boolean>;
    deleteMaterial(materialId: bigint): Promise<boolean>;
    deleteProblem(problemId: bigint): Promise<boolean>;
    generateDiagram(request: GenerateDiagramRequest): Promise<GenerateDiagramResponse>;
    generateStudyMaterial(request: GenerateMaterialRequest): Promise<GenerateMaterialResponse>;
    getCallerUserProfile(): Promise<UserProfilePublic | null>;
    getCallerUserRole(): Promise<UserRole>;
    getDiagram(diagramId: bigint): Promise<Diagram | null>;
    getMaterial(materialId: bigint): Promise<StudyMaterial | null>;
    getProblem(problemId: bigint): Promise<Problem | null>;
    getUserDiagrams(): Promise<Array<Diagram>>;
    getUserMaterials(): Promise<Array<StudyMaterial>>;
    getUserProblems(): Promise<Array<Problem>>;
    getUserProfile(user: Principal): Promise<UserProfilePublic | null>;
    isCallerAdmin(): Promise<boolean>;
    saveCallerUserProfile(displayName: string): Promise<void>;
    solveProblem(request: SolveRequest): Promise<SolveResponse>;
    transform(input: TransformationInput): Promise<TransformationOutput>;
    transformDiagram(input: TransformationInput): Promise<TransformationOutput>;
    transformMaterials(input: TransformationInput): Promise<TransformationOutput>;
}
