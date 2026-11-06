<?php

namespace Database\Seeders;

use App\Models\Store;
use App\Models\Register;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;

class DatabaseSeeder extends Seeder
{
    use WithoutModelEvents;

    public function run(): void
    {
        // 1. Seed roles & permissions first
        $this->call(RolePermissionSeeder::class);

        // 2. Create admin user
        $admin = User::firstOrCreate(
            ['email' => 'admin@shop.com'],
            [
                'name'     => 'Admin User',
                'password' => bcrypt('password'),
            ]
        );
        $admin->syncRoles(['admin']);

        // 3. Create a sales user
        $sales = User::firstOrCreate(
            ['email' => 'sales@shop.com'],
            [
                'name'     => 'Sales Staff',
                'password' => bcrypt('password'),
            ]
        );
        $sales->syncRoles(['sales']);

        // Stores and registers are created by the administrator from the application.
    }
}
