<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;

class PortfolioBackup extends Command
{
    /**
     * The name and signature of the console command.
     *
     * @var string
     */
    protected $signature = 'portfolio:backup {--output=backups/portfolio.sql}';

    /**
     * The console command description.
     *
     * @var string
     */
    protected $description = 'Export the MySQL portfolio database';

    /**
     * Execute the console command.
     */
    public function handle()
    {
        $output = base_path($this->option('output'));
        if (!is_dir(dirname($output))) {
            mkdir(dirname($output), 0755, true);
        }

        $database = config('database.connections.mysql.database');
        $host = config('database.connections.mysql.host');
        $port = config('database.connections.mysql.port');
        $username = config('database.connections.mysql.username');
        $password = config('database.connections.mysql.password');

        $command = sprintf(
            'mysqldump --host=%s --port=%s --user=%s --password=%s --single-transaction %s',
            escapeshellarg((string) $host),
            escapeshellarg((string) $port),
            escapeshellarg((string) $username),
            escapeshellarg((string) $password),
            escapeshellarg((string) $database),
        );

        exec($command . ' > ' . escapeshellarg($output), $lines, $status);
        if ($status !== 0) {
            $this->error('mysqldump failed. Install MySQL client tools or configure a server-level backup.');
            return self::FAILURE;
        }

        $this->info("Portfolio database backup written to {$output}");
        return self::SUCCESS;
    }
}
