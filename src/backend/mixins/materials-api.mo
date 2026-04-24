import List "mo:core/List";
import Map "mo:core/Map";
import Text "mo:core/Text";
import Time "mo:core/Time";
import Runtime "mo:core/Runtime";
import AccessControl "mo:caffeineai-authorization/access-control";
import OutCall "mo:caffeineai-http-outcalls/outcall";
import CommonTypes "../types/common";
import ProfileTypes "../types/profile";
import MaterialsTypes "../types/materials";
import MaterialsLib "../lib/materials";
import ProfileLib "../lib/profile";
import AiLib "../lib/ai";

mixin (
  accessControlState : AccessControl.AccessControlState,
  profiles : Map.Map<CommonTypes.UserId, ProfileTypes.UserProfile>,
  materials : List.List<MaterialsTypes.StudyMaterial>,
  nextMaterialId : { var value : Nat },
) {
  public query func transformMaterials(input : OutCall.TransformationInput) : async OutCall.TransformationOutput {
    OutCall.transform(input);
  };

  public shared ({ caller }) func generateStudyMaterial(request : MaterialsTypes.GenerateMaterialRequest) : async MaterialsTypes.GenerateMaterialResponse {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized");
    };

    let prompt = AiLib.buildStudyGuidePrompt(request.sourceText, request.subject);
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
      transformMaterials,
    );

    let jsonContent = AiLib.extractOpenAIContent(rawResponse);

    let studyGuideText = AiLib.extractJsonStringField(jsonContent, "studyGuide");

    // Store raw JSON content so the frontend can parse the flashcards array
    // We store one placeholder flashcard pointing to the raw JSON for parsing
    let flashcards : [MaterialsTypes.Flashcard] = [{
      term = "__raw_json__";
      definition = jsonContent;
    }];

    let id = nextMaterialId.value;
    nextMaterialId.value := id + 1;

    let input : MaterialsTypes.StudyMaterialInput = {
      sourceText = request.sourceText;
      subject = request.subject;
    };

    let material = MaterialsLib.createStudyMaterial(
      materials,
      id,
      caller,
      input,
      if (studyGuideText == "") jsonContent else studyGuideText,
      flashcards,
      Time.now(),
    );

    ProfileLib.incrementStudyGuidesCreated(profiles, caller);

    {
      materialId = material.id;
      studyGuideText = material.studyGuideText;
      flashcards = material.flashcards;
    };
  };

  public query ({ caller }) func getUserMaterials() : async [MaterialsTypes.StudyMaterial] {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized");
    };
    MaterialsLib.getUserMaterials(materials, caller);
  };

  public query ({ caller }) func getMaterial(materialId : Nat) : async ?MaterialsTypes.StudyMaterial {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized");
    };
    MaterialsLib.getMaterial(materials, materialId, caller);
  };

  public shared ({ caller }) func deleteMaterial(materialId : Nat) : async Bool {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized");
    };
    MaterialsLib.deleteMaterial(materials, materialId, caller);
  };
};
