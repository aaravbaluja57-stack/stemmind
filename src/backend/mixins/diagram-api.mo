import List "mo:core/List";
import Map "mo:core/Map";
import Text "mo:core/Text";
import Time "mo:core/Time";
import Runtime "mo:core/Runtime";
import AccessControl "mo:caffeineai-authorization/access-control";
import OutCall "mo:caffeineai-http-outcalls/outcall";
import CommonTypes "../types/common";
import ProfileTypes "../types/profile";
import DiagramTypes "../types/diagram";
import DiagramLib "../lib/diagram";
import ProfileLib "../lib/profile";
import AiLib "../lib/ai";

mixin (
  accessControlState : AccessControl.AccessControlState,
  profiles : Map.Map<CommonTypes.UserId, ProfileTypes.UserProfile>,
  diagrams : List.List<DiagramTypes.Diagram>,
  nextDiagramId : { var value : Nat },
) {
  public query func transformDiagram(input : OutCall.TransformationInput) : async OutCall.TransformationOutput {
    OutCall.transform(input);
  };

  public shared ({ caller }) func generateDiagram(request : DiagramTypes.GenerateDiagramRequest) : async DiagramTypes.GenerateDiagramResponse {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized");
    };

    let prompt = AiLib.buildDiagramPrompt(request.description, request.subject, request.gradeLevel);
    let requestBody = AiLib.buildOpenAIRequestBody(prompt);
    let apiKey = "";

    let headers : [OutCall.Header] = [
      { name = "Content-Type"; value = "application/json" },
      { name = "Authorization"; value = "Bearer " # apiKey },
    ];

    let rawResponse = await OutCall.httpPostRequest(
      "https://api.openai.com/v1/chat/completions",
      headers,
      requestBody,
      transformDiagram,
    );

    let jsonContent = AiLib.extractOpenAIContent(rawResponse);

    let svgContent = AiLib.extractJsonStringField(jsonContent, "svgContent");
    let diagramDescription = AiLib.extractJsonStringField(jsonContent, "diagramDescription");

    let imageUrl = if (svgContent != "") {
      "data:image/svg+xml;utf8," # svgContent;
    } else if (diagramDescription != "") {
      "data:text/plain;charset=utf-8," # diagramDescription;
    } else {
      "data:text/plain;charset=utf-8," # jsonContent;
    };

    let id = nextDiagramId.value;
    nextDiagramId.value := id + 1;

    let input : DiagramTypes.DiagramInput = {
      description = request.description;
      subject = request.subject;
      gradeLevel = request.gradeLevel;
    };

    let diagram = DiagramLib.createDiagram(
      diagrams,
      id,
      caller,
      input,
      imageUrl,
      Time.now(),
    );

    ProfileLib.incrementDiagramsCreated(profiles, caller);

    {
      diagramId = diagram.id;
      imageUrl = diagram.imageUrl;
    };
  };

  public query ({ caller }) func getUserDiagrams() : async [DiagramTypes.Diagram] {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized");
    };
    DiagramLib.getUserDiagrams(diagrams, caller);
  };

  public query ({ caller }) func getDiagram(diagramId : Nat) : async ?DiagramTypes.Diagram {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized");
    };
    DiagramLib.getDiagram(diagrams, diagramId, caller);
  };

  public shared ({ caller }) func deleteDiagram(diagramId : Nat) : async Bool {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized");
    };
    DiagramLib.deleteDiagram(diagrams, diagramId, caller);
  };
};
