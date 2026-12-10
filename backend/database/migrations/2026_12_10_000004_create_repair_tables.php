<?php
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::create('repairs', function (Blueprint $table) {
            $table->id();
            $table->foreignId('device_id')->constrained()->restrictOnDelete();
            $table->foreignId('technician_id')->nullable()->constrained('users')->restrictOnDelete();
            $table->text('description');
            $table->text('diagnosis')->nullable();
            $table->string('status')->default('RECU');
            $table->string('test_result')->nullable();
            $table->timestamp('received_at');
            $table->timestamp('closed_at')->nullable();
            $table->timestamps();
            $table->index(['device_id', 'status']);
        });
        Schema::create('quotes', function (Blueprint $table) {
            $table->id();
            $table->foreignId('repair_id')->unique()->constrained()->restrictOnDelete();
            $table->decimal('labor_cost', 10, 2);
            $table->string('status');
            $table->timestamp('submitted_at');
            $table->timestamp('decided_at')->nullable();
            $table->timestamps();
        });
        Schema::create('quote_items', function (Blueprint $table) {
            $table->id();
            $table->foreignId('quote_id')->constrained()->restrictOnDelete();
            $table->foreignId('part_id')->constrained()->restrictOnDelete();
            $table->unsignedInteger('quantity');
            $table->decimal('unit_price', 10, 2);
            $table->unique(['quote_id', 'part_id']);
            $table->timestamps();
        });
    }
    public function down(): void
    {
        Schema::dropIfExists('quote_items');
        Schema::dropIfExists('quotes');
        Schema::dropIfExists('repairs');
    }
};
