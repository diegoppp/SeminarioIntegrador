import { Inject } from '@nestjs/common';

type EntityClass = { name: string };

export function getRepositoryToken(entity: EntityClass): string {
  return `${entity.name}Repository`;
}

export function InjectRepository(
  entity: EntityClass,
): ReturnType<typeof Inject> {
  return Inject(getRepositoryToken(entity));
}

export function InjectDataSource(): ReturnType<typeof Inject> {
  return Inject('DataSource');
}
