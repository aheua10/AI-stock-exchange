import { Body, Controller, Post } from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { CreateUserDto } from '@ai-stock-exchange/contracts';
import { Public } from '../../common/decorators/public.decorator';
import { ZodValidationPipe } from '../../common/pipes/zod-validation.pipe';
import { UsersService } from './users.service';

@ApiTags('Users')
@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  /**
   * Public signup endpoint. Role is forced to "trader" to avoid privilege escalation.
   */
  @Public()
  @Post()
  @ApiOperation({ summary: 'Create user (signup)' })
  @ApiResponse({ status: 201, description: 'User created' })
  async create(@Body(new ZodValidationPipe(CreateUserDto)) body: CreateUserDto) {
    return this.usersService.create({ ...body, role: 'trader' });
  }
}

