import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AuthModule } from './auth/auth.module';
import { Locus } from './locus/entities/locus.entity';
import { LocusMember } from './locus/entities/locus-member.entity';
import { LocusModule } from './locus/locus.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    TypeOrmModule.forRoot({
      type: 'postgres',
      host: process.env.DB_HOST,
      port: Number(process.env.DB_PORT),
      database: process.env.DB_NAME,
      username: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
      entities: [Locus, LocusMember],
      synchronize: false,
      logging: true,
    }),
    AuthModule,
    LocusModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
