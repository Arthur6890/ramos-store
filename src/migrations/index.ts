import * as migration_20260918_192352_initial from './20260918_192352_initial';
import * as migration_20260918_221912_testimonials_collection from './20260918_221912_testimonials_collection';
import * as migration_20261209_193019_supplier_import from './20261209_193019_supplier_import';
import * as migration_20261210_171329_order_options from './20261210_171329_order_options';

export const migrations = [
  {
    up: migration_20260918_192352_initial.up,
    down: migration_20260918_192352_initial.down,
    name: '20260918_192352_initial',
  },
  {
    up: migration_20260918_221912_testimonials_collection.up,
    down: migration_20260918_221912_testimonials_collection.down,
    name: '20260918_221912_testimonials_collection',
  },
  {
    up: migration_20261209_193019_supplier_import.up,
    down: migration_20261209_193019_supplier_import.down,
    name: '20261209_193019_supplier_import',
  },
  {
    up: migration_20261210_171329_order_options.up,
    down: migration_20261210_171329_order_options.down,
    name: '20261210_171329_order_options'
  },
];
