import List "mo:core/List";
import Map "mo:core/Map";
import Text "mo:core/Text";
import Time "mo:core/Time";
import Runtime "mo:core/Runtime";
import AccessControl "mo:caffeineai-authorization/access-control";
import OutCall "mo:caffeineai-http-outcalls/outcall";
import CommonTypes "../types/common";
import ProfileTypes "../types/profile";
import SolverTypes "../types/solver";
import SolverLib "../lib/solver";
import ProfileLib "../lib/profile";
import AiLib "../lib/ai";

mixin (
  accessControlState : AccessControl.AccessControlState,
  profiles : Map.Map<CommonTypes.UserId, ProfileTypes.UserProfile>,
  problems : List.List<SolverTypes.Problem>,
  nextProblemId : { var value : Nat },
) {
  public query func transform(input : OutCall.TransformationInput) : async OutCall.TransformationOutput {
    OutCall.transform(input);
  };

  public shared ({ caller }) func solveProblem(request : SolverTypes.SolveRequest) : async SolverTypes.SolveResponse {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized");
    };

    let prompt = AiLib.buildSolverPrompt(request.problemText, request.subject);
    let requestBody = AiLib.buildOpenAIRequestBody(prompt);
    let apiKey = ""; // API key configured via environment — frontend passes via headers or stored in canister config

    let headers : [OutCall.Header] = [
      { name = "Content-Type"; value = "application/json" },
      { name = "Authorization"; value = "Bearer " # apiKey },
    ];

    let rawResponse = await OutCall.httpPostRequest(
      "https://api.openai.com/v1/chat/completions",
      headers,
      requestBody,
      transform,
    );

    // Extract the content field from the OpenAI response wrapper
    let jsonContent = AiLib.extractOpenAIContent(rawResponse);

    // Extract solution text; steps are encoded in JSON for frontend to parse
    let solutionText = AiLib.extractJsonStringField(jsonContent, "solution");

    // Store a single step containing the full AI response for frontend parsing
    let steps : [SolverTypes.SolverStep] = [{
      stepNumber = 1;
      description = "AI Solution";
      explanation = if (solutionText == "") jsonContent else solutionText;
    }];

    let id = nextProblemId.value;
    nextProblemId.value := id + 1;

    let input : SolverTypes.ProblemInput = {
      problemText = request.problemText;
      subject = request.subject;
    };

    let problem = SolverLib.solveProblem(
      problems,
      id,
      caller,
      input,
      if (solutionText == "") jsonContent else solutionText,
      steps,
      Time.now(),
    );

    ProfileLib.incrementProblemsSolved(profiles, caller);

    {
      problemId = problem.id;
      solutionText = problem.solutionText;
      steps = problem.steps;
    };
  };

  public query ({ caller }) func getUserProblems() : async [SolverTypes.Problem] {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized");
    };
    SolverLib.getUserProblems(problems, caller);
  };

  public query ({ caller }) func getProblem(problemId : Nat) : async ?SolverTypes.Problem {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized");
    };
    SolverLib.getProblem(problems, problemId, caller);
  };

  public shared ({ caller }) func deleteProblem(problemId : Nat) : async Bool {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized");
    };
    SolverLib.deleteProblem(problems, problemId, caller);
  };
};
