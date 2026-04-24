import Common "common";

module {
  public type Diagram = {
    id : Nat;
    ownerId : Common.UserId;
    description : Text;
    subject : Common.Subject;
    gradeLevel : Common.GradeLevel;
    imageUrl : Text;
    createdAt : Common.Timestamp;
  };

  public type DiagramInput = {
    description : Text;
    subject : Common.Subject;
    gradeLevel : Common.GradeLevel;
  };

  public type GenerateDiagramRequest = {
    description : Text;
    subject : Common.Subject;
    gradeLevel : Common.GradeLevel;
  };

  public type GenerateDiagramResponse = {
    diagramId : Nat;
    imageUrl : Text;
  };
};
