import Map "mo:core/Map";
import Principal "mo:core/Principal";
import CommonTypes "../types/common";
import ProfileTypes "../types/profile";

module {
  public func toPublic(profile : ProfileTypes.UserProfile) : ProfileTypes.UserProfilePublic {
    {
      displayName = profile.displayName;
      totalProblemsSolved = profile.totalProblemsSolved;
      totalDiagramsCreated = profile.totalDiagramsCreated;
      totalStudyGuidesCreated = profile.totalStudyGuidesCreated;
    };
  };

  public func getProfile(
    profiles : Map.Map<CommonTypes.UserId, ProfileTypes.UserProfile>,
    userId : CommonTypes.UserId,
  ) : ?ProfileTypes.UserProfilePublic {
    switch (profiles.get(userId)) {
      case (?p) ?toPublic(p);
      case null null;
    };
  };

  public func getOrCreateProfile(
    profiles : Map.Map<CommonTypes.UserId, ProfileTypes.UserProfile>,
    userId : CommonTypes.UserId,
  ) : ProfileTypes.UserProfile {
    switch (profiles.get(userId)) {
      case (?p) p;
      case null {
        let newProfile : ProfileTypes.UserProfile = {
          var displayName = "";
          var totalProblemsSolved = 0;
          var totalDiagramsCreated = 0;
          var totalStudyGuidesCreated = 0;
        };
        profiles.add(userId, newProfile);
        newProfile;
      };
    };
  };

  public func updateDisplayName(
    profiles : Map.Map<CommonTypes.UserId, ProfileTypes.UserProfile>,
    userId : CommonTypes.UserId,
    displayName : Text,
  ) : () {
    let profile = getOrCreateProfile(profiles, userId);
    profile.displayName := displayName;
  };

  public func incrementProblemsSolved(
    profiles : Map.Map<CommonTypes.UserId, ProfileTypes.UserProfile>,
    userId : CommonTypes.UserId,
  ) : () {
    let profile = getOrCreateProfile(profiles, userId);
    profile.totalProblemsSolved := profile.totalProblemsSolved + 1;
  };

  public func incrementDiagramsCreated(
    profiles : Map.Map<CommonTypes.UserId, ProfileTypes.UserProfile>,
    userId : CommonTypes.UserId,
  ) : () {
    let profile = getOrCreateProfile(profiles, userId);
    profile.totalDiagramsCreated := profile.totalDiagramsCreated + 1;
  };

  public func incrementStudyGuidesCreated(
    profiles : Map.Map<CommonTypes.UserId, ProfileTypes.UserProfile>,
    userId : CommonTypes.UserId,
  ) : () {
    let profile = getOrCreateProfile(profiles, userId);
    profile.totalStudyGuidesCreated := profile.totalStudyGuidesCreated + 1;
  };
};
