import Text "mo:core/Text";
import CommonTypes "../types/common";

module {
  public func subjectToText(subject : CommonTypes.Subject) : Text {
    switch (subject) {
      case (#math) "Mathematics";
      case (#physics) "Physics";
      case (#chemistry) "Chemistry";
      case (#biology) "Biology";
    };
  };

  public func gradeLevelToText(gradeLevel : CommonTypes.GradeLevel) : Text {
    switch (gradeLevel) {
      case (#elementary) "Elementary School";
      case (#middleSchool) "Middle School";
      case (#highSchool) "High School";
      case (#college) "College / Undergraduate";
      case (#graduate) "Graduate / Advanced";
    };
  };

  public func buildSolverPrompt(
    problemText : Text,
    subject : CommonTypes.Subject,
  ) : Text {
    let subjectName = subjectToText(subject);
    "You are an expert " # subjectName # " tutor. Solve the following problem step by step.\n\n" #
    "Problem: " # problemText # "\n\n" #
    "Respond with a JSON object in this exact format (no markdown, no code blocks, just raw JSON):\n" #
    "{\"solution\": \"<full solution text>\", \"steps\": [{\"stepNumber\": 1, \"description\": \"<step title>\", \"explanation\": \"<detailed explanation>\"}]}";
  };

  public func buildDiagramPrompt(
    description : Text,
    subject : CommonTypes.Subject,
    gradeLevel : CommonTypes.GradeLevel,
  ) : Text {
    let subjectName = subjectToText(subject);
    let levelName = gradeLevelToText(gradeLevel);
    "You are an expert " # subjectName # " educator creating educational diagrams for " # levelName # " students.\n\n" #
    "Create a detailed description for a diagram about: " # description # "\n\n" #
    "Respond with a JSON object in this exact format (no markdown, no code blocks, just raw JSON):\n" #
    "{\"diagramDescription\": \"<detailed diagram description>\", \"svgContent\": \"<simple SVG markup for the diagram, encoded as a single line>\"}";
  };

  public func buildStudyGuidePrompt(
    sourceText : Text,
    subject : CommonTypes.Subject,
  ) : Text {
    let subjectName = subjectToText(subject);
    "You are an expert " # subjectName # " tutor. Create a comprehensive study guide and flashcards from the following content.\n\n" #
    "Source material: " # sourceText # "\n\n" #
    "Respond with a JSON object in this exact format (no markdown, no code blocks, just raw JSON):\n" #
    "{\"studyGuide\": \"<comprehensive study guide text>\", \"flashcards\": [{\"term\": \"<key term>\", \"definition\": \"<clear definition>\"}]}";
  };

  // Escape a string for use inside a JSON string value
  public func escapeJsonString(s : Text) : Text {
    var result = "";
    for (c in s.toIter()) {
      if (c == '\"') {
        result := result # "\\\"";
      } else if (c == '\\') {
        result := result # "\\\\";
      } else if (c == '\n') {
        result := result # "\\n";
      } else if (c == '\r') {
        result := result # "\\r";
      } else if (c == '\t') {
        result := result # "\\t";
      } else {
        result := result # Text.fromChar(c);
      };
    };
    result;
  };

  // Build OpenAI API request body
  public func buildOpenAIRequestBody(prompt : Text) : Text {
    let escapedPrompt = escapeJsonString(prompt);
    "{\"model\":\"gpt-4o-mini\",\"messages\":[{\"role\":\"user\",\"content\":\"" # escapedPrompt # "\"}],\"temperature\":0.3,\"max_tokens\":2000}";
  };

  // Extract the content field from OpenAI chat completion response.
  // Handles the outer OpenAI wrapper: {"choices":[{"message":{"content":"..."}},...]}
  public func extractOpenAIContent(response : Text) : Text {
    let needle = "\"content\":\"";
    let parts = response.split(#text needle);
    var result = response; // fallback to full response
    var first = true;
    for (part in parts) {
      if (first) {
        first := false;
      } else if (result == response) {
        let chars = part.toArray();
        var val = "";
        var i = 0;
        var escaped = false;
        while (i < chars.size()) {
          let c = chars[i];
          if (escaped) {
            if (c == 'n') {
              val := val # "\n";
            } else if (c == 't') {
              val := val # "\t";
            } else if (c == '\"') {
              val := val # "\"";
            } else if (c == '\\') {
              val := val # "\\";
            } else {
              val := val # Text.fromChar(c);
            };
            escaped := false;
          } else if (c == '\\') {
            escaped := true;
          } else if (c == '\"') {
            i := chars.size(); // break
          } else {
            val := val # Text.fromChar(c);
          };
          i := i + 1;
        };
        result := val;
      };
    };
    result;
  };

  // Extracts a simple string value for a JSON key from a flat JSON string.
  public func extractJsonStringField(json : Text, key : Text) : Text {
    let needle = "\"" # key # "\":\"";
    let parts = json.split(#text needle);
    var result = "";
    var first = true;
    for (part in parts) {
      if (first) {
        first := false;
      } else if (result == "") {
        let chars = part.toArray();
        var val = "";
        var i = 0;
        var escaped = false;
        while (i < chars.size()) {
          let c = chars[i];
          if (escaped) {
            if (c == 'n') { val := val # "\n" }
            else if (c == 't') { val := val # "\t" }
            else { val := val # Text.fromChar(c) };
            escaped := false;
          } else if (c == '\\') {
            escaped := true;
          } else if (c == '\"') {
            i := chars.size();
          } else {
            val := val # Text.fromChar(c);
          };
          i := i + 1;
        };
        result := val;
      };
    };
    result;
  };
};
