<script lang="ts">
import type { AdminRecentAuthorRequest } from "#shared/types";

interface AdminPendingAuthorRequestsProps {
  requests?: AdminRecentAuthorRequest[];
}

interface AdminPendingAuthorRequestsEmits {
  (e: "handle-request", id: string, action: "approve" | "reject"): void;
}
</script>

<script setup lang="ts">
const props = withDefaults(defineProps<AdminPendingAuthorRequestsProps>(), {
  requests: undefined,
});

const emit = defineEmits<AdminPendingAuthorRequestsEmits>();
</script>

<template>
  <AdminSectionCard
    title="Author requests"
    subtitle="Users requesting author status"
    action-to="/admin/author-requests"
    action-label="View all"
  >
    <div v-if="requests?.length" class="divide-y divide-default">
      <div
        v-for="req in requests"
        :key="req.id"
        class="flex items-center gap-3 px-5 py-3.5 motion-safe:transition-colors hover:bg-muted/40"
      >
        <UAvatar
          :src="req.avatar"
          :alt="`${req.firstName} ${req.lastName}`"
          size="sm"
          icon="i-lucide:user"
        />

        <div class="min-w-0 flex-1">
          <p class="truncate text-sm font-semibold text-default">
            {{ req.firstName }} {{ req.lastName }}
          </p>
          <p class="truncate text-xs text-muted">{{ req.email }}</p>
        </div>

        <div class="flex shrink-0 gap-1">
          <UButton
            label="Approve"
            size="xs"
            color="success"
            variant="subtle"
            @click="emit('handle-request', req.id, 'approve')"
          />

          <UButton
            label="Reject"
            size="xs"
            color="error"
            variant="subtle"
            @click="emit('handle-request', req.id, 'reject')"
          />
        </div>
      </div>
    </div>

    <div v-else class="p-5">
      <div
        class="flex flex-col items-center gap-1.5 rounded-md border border-dashed border-default p-6 text-center"
      >
        <UIcon name="i-lucide:check-circle" class="size-6 text-success" />
        <p class="text-sm font-medium text-default">All caught up!</p>
        <p class="text-xs text-muted">No pending author requests.</p>
      </div>
    </div>
  </AdminSectionCard>
</template>
