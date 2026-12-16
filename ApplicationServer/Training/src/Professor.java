import java.util.List;

public class Professor {
    private String type;
    private String name;
    private int attack;
    private int hp;
    private int speed;
    private int accuracy;
    private int criticalRate;
    private String rank;
    private List<Skill> setSkills;

    /*
    ユーザが選択したスキルをセットする．
    */
    public void setSkill(Skill skill) {
        this.setSkills.add(skill);
    }

    /*
    ユーザが入力した名前をセットする．．
    */
    public void setName (String name) {
        this.name = name;
    }

}
