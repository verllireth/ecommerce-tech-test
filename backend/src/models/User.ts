import {
  Table,
  Column,
  Model,
  DataType,
  Default,
  HasMany,
} from "sequelize-typescript";

import { Cart } from "./Cart";

export enum UserRole {
  USER = "USER",
  ADMIN = "ADMIN",
}

@Table({
  tableName: "users",
  timestamps: true,
})
export class User extends Model {
  @Column({
    type: DataType.STRING,
    allowNull: false,
  })
  declare name: string;

  @Column({
    type: DataType.STRING,
    allowNull: false,
    unique: true,
  })
  declare email: string;

  @Column({
    type: DataType.STRING,
    allowNull: false,
  })
  declare password: string;

  @Default(UserRole.USER)
  @Column({
    type: DataType.ENUM("USER", "ADMIN"),
  })
  declare role: UserRole;
  @HasMany(() => Cart)
declare cartItems: Cart[];
} 