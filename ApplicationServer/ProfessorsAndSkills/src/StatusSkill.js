import { Skill } from './Skill.js';

export class StatusSkill extends Skill {
    constructor(skillName, maxUses, statusType, points, successRate) {
        super(skillName, maxUses);
        this.statusType = statusType;
        this.points = points;
        this.successRate = successRate;
    }

    executeEffect(user, target) {
        if (Math.random() * 100 < this.successRate) {
            const receiver = this.points > 0 ? user : target;
            receiver.addStatus(this.statusType, this.points);
        }
    }
}