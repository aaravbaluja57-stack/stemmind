import Map "mo:core/Map";
import List "mo:core/List";
import Principal "mo:core/Principal";
import AccessControl "mo:caffeineai-authorization/access-control";
import MixinAuthorization "mo:caffeineai-authorization/MixinAuthorization";
import MixinObjectStorage "mo:caffeineai-object-storage/Mixin";
import CommonTypes "types/common";
import ProfileTypes "types/profile";
import SolverTypes "types/solver";
import DiagramTypes "types/diagram";
import MaterialsTypes "types/materials";
import ProfileMixin "mixins/profile-api";
import SolverMixin "mixins/solver-api";
import DiagramMixin "mixins/diagram-api";
import MaterialsMixin "mixins/materials-api";

actor {
  // Authorization
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  // Object storage infrastructure
  include MixinObjectStorage();

  // User profiles
  let profiles = Map.empty<CommonTypes.UserId, ProfileTypes.UserProfile>();
  include ProfileMixin(accessControlState, profiles);

  // Problem solver state
  let problems = List.empty<SolverTypes.Problem>();
  let nextProblemId = { var value : Nat = 0 };
  include SolverMixin(accessControlState, profiles, problems, nextProblemId);

  // Diagram generator state
  let diagrams = List.empty<DiagramTypes.Diagram>();
  let nextDiagramId = { var value : Nat = 0 };
  include DiagramMixin(accessControlState, profiles, diagrams, nextDiagramId);

  // Study materials state
  let materials = List.empty<MaterialsTypes.StudyMaterial>();
  let nextMaterialId = { var value : Nat = 0 };
  include MaterialsMixin(accessControlState, profiles, materials, nextMaterialId);
};
