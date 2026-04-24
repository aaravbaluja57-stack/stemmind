module {
  public type UserId = Principal;
  public type Timestamp = Int;

  public type Subject = {
    #math;
    #physics;
    #chemistry;
    #biology;
  };

  public type GradeLevel = {
    #elementary;
    #middleSchool;
    #highSchool;
    #college;
    #graduate;
  };
};
