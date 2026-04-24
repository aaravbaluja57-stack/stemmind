import List "mo:core/List";
import Principal "mo:core/Principal";
import CommonTypes "../types/common";
import MaterialsTypes "../types/materials";

module {
  public func createStudyMaterial(
    materials : List.List<MaterialsTypes.StudyMaterial>,
    nextId : Nat,
    ownerId : CommonTypes.UserId,
    input : MaterialsTypes.StudyMaterialInput,
    studyGuideText : Text,
    flashcards : [MaterialsTypes.Flashcard],
    createdAt : CommonTypes.Timestamp,
  ) : MaterialsTypes.StudyMaterial {
    let material : MaterialsTypes.StudyMaterial = {
      id = nextId;
      ownerId;
      sourceText = input.sourceText;
      studyGuideText;
      flashcards;
      subject = input.subject;
      createdAt;
    };
    materials.add(material);
    material;
  };

  public func getUserMaterials(
    materials : List.List<MaterialsTypes.StudyMaterial>,
    userId : CommonTypes.UserId,
  ) : [MaterialsTypes.StudyMaterial] {
    materials.filter(func(m) { Principal.equal(m.ownerId, userId) }).toArray();
  };

  public func getMaterial(
    materials : List.List<MaterialsTypes.StudyMaterial>,
    materialId : Nat,
    userId : CommonTypes.UserId,
  ) : ?MaterialsTypes.StudyMaterial {
    materials.find(func(m) { m.id == materialId and Principal.equal(m.ownerId, userId) });
  };

  public func deleteMaterial(
    materials : List.List<MaterialsTypes.StudyMaterial>,
    materialId : Nat,
    userId : CommonTypes.UserId,
  ) : Bool {
    let sizeBefore = materials.size();
    let filtered = materials.filter(func(m) {
      not (m.id == materialId and Principal.equal(m.ownerId, userId))
    });
    if (filtered.size() < sizeBefore) {
      materials.clear();
      materials.append(filtered);
      true;
    } else {
      false;
    };
  };
};
