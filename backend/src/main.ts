import { NestFactory, Reflector } from '@nestjs/core';
import { ClassSerializerInterceptor, ValidationPipe } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.enableCors({
    origin: '*',
    methods: '*',
  });
  app.useGlobalInterceptors(new ClassSerializerInterceptor(app.get(Reflector)));
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  const swaggerConfig = new DocumentBuilder()
    .setTitle('LogiSales API')
    .setDescription('Documentacao da API para gestao de ordens de venda, agendamentos e auditoria.')
    .setVersion('1.0')
    .addTag('sales-orders', 'Ordens de venda')
    .addTag('delivery-schedules', 'Agendamentos de entrega')
    .addTag('clients', 'Clientes')
    .addTag('transport-types', 'Tipos de transporte')
    .addTag('items', 'Itens')
    .addApiKey(
      {
        type: 'apiKey',
        name: 'x-actor',
        in: 'header',
        description: 'Nome do usuario responsavel pela acao auditada.',
      },
      'x-actor',
    )
    .build();

  const swaggerDocument = SwaggerModule.createDocument(app, swaggerConfig);
  SwaggerModule.setup('api/docs', app, swaggerDocument, {
    swaggerOptions: {
      persistAuthorization: true,
    },
  });

  await app.listen(3000);
}
bootstrap();
