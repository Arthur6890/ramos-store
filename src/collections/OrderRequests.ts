import type { CollectionConfig } from 'payload'

import { MAX_QUANTITY } from '@/lib/order/pricing'

import { priceOrderRequest } from './hooks/priceOrderRequest'

export const OrderRequests: CollectionConfig = {
  slug: 'order-requests',
  labels: {
    singular: 'Order Request',
    plural: 'Order Requests',
  },
  admin: {
    useAsTitle: 'customerName',
    defaultColumns: ['customerName', 'status', 'totalPrice', 'createdAt'],
  },
  hooks: {
    beforeValidate: [priceOrderRequest],
  },
  access: {
    // Customers order anonymously only through /api/pedido (bot check, then the Local API);
    // Payload's public REST/GraphQL create stays closed.
    create: ({ req }) => req.payloadAPI === 'local' || Boolean(req.user),
    // Only the seller can see and manage Order Requests.
    read: ({ req }) => Boolean(req.user),
    update: ({ req }) => Boolean(req.user),
    delete: ({ req }) => Boolean(req.user),
  },
  fields: [
    {
      name: 'customerName',
      type: 'text',
      required: true,
      maxLength: 80,
    },
    {
      name: 'items',
      type: 'array',
      required: true,
      minRows: 1,
      fields: [
        {
          name: 'jersey',
          type: 'relationship',
          relationTo: 'jerseys',
          required: true,
        },
        {
          name: 'size',
          type: 'text',
          required: true,
        },
        {
          name: 'quantity',
          type: 'number',
          required: true,
          min: 1,
          max: MAX_QUANTITY,
        },
        { name: 'versaoJogador', label: 'Versão jogador', type: 'checkbox', defaultValue: false },
        { name: 'mangaLonga', label: 'Manga longa', type: 'checkbox', defaultValue: false },
        { name: 'patch', label: 'Patch', type: 'checkbox', defaultValue: false },
        { name: 'personalizacaoNome', label: 'Personalização: nome', type: 'text', maxLength: 15 },
        { name: 'personalizacaoNumero', label: 'Personalização: número', type: 'text', maxLength: 2 },
        {
          name: 'priceAtOrder',
          type: 'number',
          required: true,
          min: 0,
          admin: {
            description: 'Preço da Jersey mais as opções no momento do pedido, calculado pelo servidor.',
          },
        },
      ],
    },
    {
      name: 'totalPrice',
      type: 'number',
      required: true,
      min: 0,
    },
    {
      name: 'status',
      type: 'select',
      required: true,
      defaultValue: 'pending',
      options: [
        { label: 'Pending', value: 'pending' },
        { label: 'Contacted', value: 'contacted' },
        { label: 'Completed', value: 'completed' },
        { label: 'Cancelled', value: 'cancelled' },
      ],
    },
  ],
}
