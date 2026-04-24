import Common "common";

module {
  public type Flashcard = {
    term : Text;
    definition : Text;
  };

  public type StudyMaterial = {
    id : Nat;
    ownerId : Common.UserId;
    sourceText : Text;
    studyGuideText : Text;
    flashcards : [Flashcard];
    subject : Common.Subject;
    createdAt : Common.Timestamp;
  };

  public type StudyMaterialInput = {
    sourceText : Text;
    subject : Common.Subject;
  };

  public type GenerateMaterialRequest = {
    sourceText : Text;
    subject : Common.Subject;
  };

  public type GenerateMaterialResponse = {
    materialId : Nat;
    studyGuideText : Text;
    flashcards : [Flashcard];
  };
};
