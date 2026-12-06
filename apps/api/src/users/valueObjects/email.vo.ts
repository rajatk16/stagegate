import {
  DOMAIN_LABEL_PATTERN,
  LOCAL_PART_PATTERN,
  MAX_EMAIL_LENGTH,
  MAX_LOCAL_PART_LENGTH,
} from '../constants';
import { InvalidEmailError } from '../errors';

export class Email {
  private constructor(private readonly value: string) {}

  static from(value: string): Email {
    if (typeof value !== 'string') {
      throw new InvalidEmailError();
    }

    const normalized = value.trim().toLowerCase();

    if (normalized.length === 0 || normalized.length > MAX_EMAIL_LENGTH) {
      throw new InvalidEmailError();
    }

    const [localPart, domain, ...extraParts] = normalized.split('@');

    if (localPart === undefined || domain === undefined || extraParts.length > 0) {
      throw new InvalidEmailError();
    }

    if (
      localPart.length === 0 ||
      localPart.length > MAX_LOCAL_PART_LENGTH ||
      !LOCAL_PART_PATTERN.test(localPart) ||
      localPart.startsWith('.') ||
      localPart.endsWith('.') ||
      localPart.includes('..')
    ) {
      throw new InvalidEmailError();
    }

    const domainLabels = domain.split('.');

    if (
      domainLabels.length < 2 ||
      domainLabels.some((label) => !DOMAIN_LABEL_PATTERN.test(label))
    ) {
      throw new InvalidEmailError();
    }

    return new Email(normalized);
  }

  equals(other: Email): boolean {
    return this.value === other.value;
  }

  toString(): string {
    return this.value;
  }
}
