#!/usr/bin/env -S node
import type { Contract as End } from '../../snapshots/e4f9661da932b44a79885be9baa5a25ab6ba6990c0451adda372e67866234f4e/contract';
import endContract from '../../snapshots/e4f9661da932b44a79885be9baa5a25ab6ba6990c0451adda372e67866234f4e/contract.json' with { type: 'json' };
import { Migration, MigrationCLI, col, fn, primaryKey, sql } from '@prisma/orm-postgres/migration';

export default class M extends Migration<never, End> {
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.createSchema({ schema: 'public' }),
      this.createTable({
        schema: 'public',
        table: 'Habbit',
        columns: [
          col('creater_id', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('id', 'SERIAL', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('name', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.createTable({
        schema: 'public',
        table: 'HabbitMember',
        columns: [
          col('habbit_id', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('joined_at', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('user_id', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
        ],
        constraints: [primaryKey(['habbit_id', 'user_id'])],
      }),
      this.createTable({
        schema: 'public',
        table: 'SharedHabbit',
        columns: [
          col('create_at', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('habbit_id', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('id', 'SERIAL', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('url', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('user_id', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.createTable({
        schema: 'public',
        table: 'User',
        columns: [
          col('email', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('id', 'SERIAL', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('name', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('password', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.addUnique({
        schema: 'public',
        table: 'User',
        constraint: 'User_email_key',
        columns: ['email'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'Habbit',
        index: 'Habbit_creater_id_idx_75873b49',
        columns: ['creater_id'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'HabbitMember',
        index: 'HabbitMember_habbit_id_idx_05f1169b',
        columns: ['habbit_id'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'HabbitMember',
        index: 'HabbitMember_user_id_idx_6c952402',
        columns: ['user_id'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'SharedHabbit',
        index: 'SharedHabbit_habbit_id_idx_05f1169b',
        columns: ['habbit_id'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'SharedHabbit',
        index: 'SharedHabbit_user_id_idx_6c952402',
        columns: ['user_id'],
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'Habbit',
        foreignKey: {
          name: 'Habbit_creater_id_fkey',
          columns: ['creater_id'],
          references: { schema: 'public', table: 'User', columns: ['id'] },
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'HabbitMember',
        foreignKey: {
          name: 'HabbitMember_habbit_id_fkey',
          columns: ['habbit_id'],
          references: { schema: 'public', table: 'Habbit', columns: ['id'] },
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'HabbitMember',
        foreignKey: {
          name: 'HabbitMember_user_id_fkey',
          columns: ['user_id'],
          references: { schema: 'public', table: 'User', columns: ['id'] },
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'SharedHabbit',
        foreignKey: {
          name: 'SharedHabbit_user_id_fkey',
          columns: ['user_id'],
          references: { schema: 'public', table: 'User', columns: ['id'] },
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'SharedHabbit',
        foreignKey: {
          name: 'SharedHabbit_habbit_id_fkey',
          columns: ['habbit_id'],
          references: { schema: 'public', table: 'Habbit', columns: ['id'] },
        },
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
