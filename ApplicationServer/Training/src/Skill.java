public class Skill {
    private String skillName;
    private int maxUses;
    private int currentUses = 0;

    /*
    技使用回数を超えていないか判定
    */
    public boolean canUse() {
        return currentUses < maxUses;
    }


   /*
    効果を実行
   */
  
    public void excuteEffect() {
        if (canUse()) {
            currentUses++;
        } else {
            throw new IllegalStateException("No uses left for this skill.");
        }
    }
}