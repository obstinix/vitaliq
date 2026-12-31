ALTER TABLE qa_runs
  MODIFY run_type ENUM('regex_suite','manual','phpunit','coverage') NOT NULL;
