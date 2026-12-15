-- +goose Up

LOCK TABLE machines IN SHARE ROW EXCLUSIVE MODE;

ALTER TABLE pending_machine_usage ADD CONSTRAINT pending_machine_usage_machine_fkey
    FOREIGN KEY (org_id, machine_id) REFERENCES machines(org_id, id) NOT VALID;
