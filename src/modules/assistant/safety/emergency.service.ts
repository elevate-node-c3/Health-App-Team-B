import { Injectable } from '@nestjs/common';
import {EMERGENCY_RULES} from '../emergency/emergency-rules';


export interface EmergencyDetectionResult {
  detected: boolean;
  ruleCode?: string;
}

@Injectable()
export class EmergencyService {
  detect(message: string) {
    const normalizedMessage = this.normalize(message);

    for (const rule of EMERGENCY_RULES) {
      for (const phrase of rule.phrases) {
        const normalizedPhrase = this.normalize(phrase);

        if (normalizedMessage.includes(normalizedPhrase)) {
          return "you should go to the closest hospital"
        
        }
      }
    }

  }

 

  private normalize(text: string): string {
    return text
      .toLowerCase()
      .trim()
      .replace(/[؟?!.,،]/g, '')
      .replace(/\s+/g, ' ');
  }
}