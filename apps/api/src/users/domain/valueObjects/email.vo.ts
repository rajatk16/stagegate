import { InvalidEmailError } from "../errors/user.error";

const MAX_EMAIL_LENGTH = 254;
const MAX_LOCAL_PART_LENGTH = 64;

const LOCAL_PART_PATTERN = /^[a-z0-9!#$%&'*+/=?^_`{|}~.-]+$/i;

const DOMAIN_LABEL_PATTERN = /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/i;

export class Email {
  private constructor(private readonly value: string) {}

  static from(value: string): Email {
    if (typeof value !== 'string') {
      throw new InvalidEmailError();
    }

    const normalized = value.trim().toLowerCase();

    if (
      normalized.length === 0 ||
      normalized.length > MAX_EMAIL_LENGTH
    ) {
      throw new InvalidEmailError();
    }

    const [localPart, domain, ...extraParts] = normalized.split('@');

    if (
      localPart === undefined ||
      domain === undefined ||
      extraParts.length > 0
    ) {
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
      domainLabels.some(
        (label) => !DOMAIN_LABEL_PATTERN.test(label),
      )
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
