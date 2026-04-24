import Common "common";

module {
  public type UserProfile = {
    var displayName : Text;
    var totalProblemsSolved : Nat;
    var totalDiagramsCreated : Nat;
    var totalStudyGuidesCreated : Nat;
  };

  public type UserProfilePublic = {
    displayName : Text;
    totalProblemsSolved : Nat;
    totalDiagramsCreated : Nat;
    totalStudyGuidesCreated : Nat;
  };
};
