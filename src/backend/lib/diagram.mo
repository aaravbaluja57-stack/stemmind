import List "mo:core/List";
import Principal "mo:core/Principal";
import CommonTypes "../types/common";
import DiagramTypes "../types/diagram";

module {
  public func createDiagram(
    diagrams : List.List<DiagramTypes.Diagram>,
    nextId : Nat,
    ownerId : CommonTypes.UserId,
    input : DiagramTypes.DiagramInput,
    imageUrl : Text,
    createdAt : CommonTypes.Timestamp,
  ) : DiagramTypes.Diagram {
    let diagram : DiagramTypes.Diagram = {
      id = nextId;
      ownerId;
      description = input.description;
      subject = input.subject;
      gradeLevel = input.gradeLevel;
      imageUrl;
      createdAt;
    };
    diagrams.add(diagram);
    diagram;
  };

  public func getUserDiagrams(
    diagrams : List.List<DiagramTypes.Diagram>,
    userId : CommonTypes.UserId,
  ) : [DiagramTypes.Diagram] {
    diagrams.filter(func(d) { Principal.equal(d.ownerId, userId) }).toArray();
  };

  public func getDiagram(
    diagrams : List.List<DiagramTypes.Diagram>,
    diagramId : Nat,
    userId : CommonTypes.UserId,
  ) : ?DiagramTypes.Diagram {
    diagrams.find(func(d) { d.id == diagramId and Principal.equal(d.ownerId, userId) });
  };

  public func deleteDiagram(
    diagrams : List.List<DiagramTypes.Diagram>,
    diagramId : Nat,
    userId : CommonTypes.UserId,
  ) : Bool {
    let sizeBefore = diagrams.size();
    let filtered = diagrams.filter(func(d) {
      not (d.id == diagramId and Principal.equal(d.ownerId, userId))
    });
    if (filtered.size() < sizeBefore) {
      diagrams.clear();
      diagrams.append(filtered);
      true;
    } else {
      false;
    };
  };
};
