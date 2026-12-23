import { Skill } from './Skill.js';

export class AttackSkill extends Skill {

    constructor(skillName, maxUses, power, accuracy) {
        super(skillName, maxUses);
        this.power = power;
        this.accuracy = accuracy;
    }

    executeEffect(user, target) {
        if (Math.random()  * 100 < this.accuracy) {
            target.takeDamage(this.power);
        } 
    }

}