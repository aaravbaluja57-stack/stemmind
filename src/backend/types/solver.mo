import Common "common";

module {
  public type SolverStep = {
    stepNumber : Nat;
    description : Text;
    explanation : Text;
  };

  public type Problem = {
    id : Nat;
    ownerId : Common.UserId;
    problemText : Text;
    subject : Common.Subject;
    solutionText : Text;
    steps : [SolverStep];
    createdAt : Common.Timestamp;
  };

  public type ProblemInput = {
    problemText : Text;
    subject : Common.Subject;
  };

  public type SolveRequest = {
    problemText : Text;
    subject : Common.Subject;
  };

  public type SolveResponse = {
    problemId : Nat;
    solutionText : Text;
    steps : [SolverStep];
  };
};
