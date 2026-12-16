import java.util.List;

public class Professor {
    private String type;
    private String name;
    private int attack;
    private int defense;
    private int hp;
    private int speed;
    private int accuracy;
    private int criticalRate;
    private String rank;
    private List<Skill> setSkills;

    /*
    ステータスに値を加算
     */
    public void addStatus(StatusType statusType, int points) {
        switch (statusType) {
            case HP:
                this.hp += points;
                break;
            case ATTACK:
                this.attack += points;
                break;
            case DEFENSE:
                this.defense += points;
                break;
            case SPEED:
                this.speed += points;
                break;
            case CRITICAL_RATE:
                this.criticalRate += points;
                break;
            case ACCURACY:
                this.accuracy += points;
                break;
        }
    }

    /*
    ユーザが選択したスキルをセットする．
    */
    public void setSkill(Skill skill) {
        this.setSkills.add(skill);
    }

    /*
    ダメージを受ける処理
    */
    public void takeDamage(int damage) {
        this.hp -= damage;
        if (this.hp < 0) {
            this.hp = 0;
        }
    }

    /*
    ユーザが入力した名前をセットする．．
    */
    public void setName (String name) {
        this.name = name;
    }

}
