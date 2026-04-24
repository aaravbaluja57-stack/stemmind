import List "mo:core/List";
import Principal "mo:core/Principal";
import CommonTypes "../types/common";
import SolverTypes "../types/solver";

module {
  public func solveProblem(
    problems : List.List<SolverTypes.Problem>,
    nextId : Nat,
    ownerId : CommonTypes.UserId,
    input : SolverTypes.ProblemInput,
    solutionText : Text,
    steps : [SolverTypes.SolverStep],
    createdAt : CommonTypes.Timestamp,
  ) : SolverTypes.Problem {
    let problem : SolverTypes.Problem = {
      id = nextId;
      ownerId;
      problemText = input.problemText;
      subject = input.subject;
      solutionText;
      steps;
      createdAt;
    };
    problems.add(problem);
    problem;
  };

  public func getUserProblems(
    problems : List.List<SolverTypes.Problem>,
    userId : CommonTypes.UserId,
  ) : [SolverTypes.Problem] {
    problems.filter(func(p) { Principal.equal(p.ownerId, userId) }).toArray();
  };

  public func getProblem(
    problems : List.List<SolverTypes.Problem>,
    problemId : Nat,
    userId : CommonTypes.UserId,
  ) : ?SolverTypes.Problem {
    problems.find(func(p) { p.id == problemId and Principal.equal(p.ownerId, userId) });
  };

  public func deleteProblem(
    problems : List.List<SolverTypes.Problem>,
    problemId : Nat,
    userId : CommonTypes.UserId,
  ) : Bool {
    let sizeBefore = problems.size();
    let filtered = problems.filter(func(p) {
      not (p.id == problemId and Principal.equal(p.ownerId, userId))
    });
    if (filtered.size() < sizeBefore) {
      problems.clear();
      problems.append(filtered);
      true;
    } else {
      false;
    };
  };
};
