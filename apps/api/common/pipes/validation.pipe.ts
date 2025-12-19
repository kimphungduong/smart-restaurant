import {
  ArgumentMetadata,
  BadRequestException,
  HttpStatus,
  Injectable,
  Type,
  ValidationError,
  ValidationPipe,
  ValidationPipeOptions,
} from '@nestjs/common';

export const validationOptions: ValidationPipeOptions = {
  transform: true,
  whitelist: true,
  forbidNonWhitelisted: true,
  forbidUnknownValues: true,
  transformOptions: {
    excludeExtraneousValues: true,
  },
  errorHttpStatusCode: HttpStatus.BAD_REQUEST,
  exceptionFactory: (errors: ValidationError[]) => {
    const errorFields = generateErrors(errors);
    const message = Object.values(errorFields).join(', ');
    return new BadRequestException(message);
  },
};

export const validationPipe = new ValidationPipe(validationOptions);

@Injectable()
export class AbstractValidationPipe extends ValidationPipe {
  constructor(
    options: ValidationPipeOptions,
    private readonly targetTypes: {
      body?: Type<any>;
      query?: Type<any>;
      params?: Type<any>;
      custom?: Type<any>;
    },
  ) {
    super(options);
  }

  async transform(value: any, metadata: ArgumentMetadata) {
    const targetType = this.targetTypes[metadata.type];
    if (!targetType) {
      return super.transform(value, metadata);
    }
    return super.transform(value, { ...metadata, metatype: targetType });
  }
}

function generateErrors(errors: ValidationError[]) {
  return errors.reduce((accumulator, currentValue) => ({
    ...accumulator,
    [currentValue.property]:
      (currentValue.children?.length ?? 0) > 0
        ? generateErrors(currentValue.children ?? [])
        : Object.values(currentValue.constraints || {}).join(', '),
  }));
}
