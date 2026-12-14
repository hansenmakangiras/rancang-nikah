<?php

namespace App\Policies;

use App\Models\Project;
use App\Models\User;

class ProjectPolicy
{
    public function view(User $user, Project $project): bool
    {
        return $project->user_id === $user->id
            || $project->members()
                ->where('user_id', $user->id)
                ->whereNotNull('accepted_at')
                ->exists();
    }

    public function update(User $user, Project $project): bool
    {
        return $project->user_id === $user->id
            || $project->members()
                ->where('user_id', $user->id)
                ->where('role', 'editor')
                ->whereNotNull('accepted_at')
                ->exists();
    }

    public function manageMembers(User $user, Project $project): bool
    {
        return $project->user_id === $user->id;
    }

    public function usePaidFeatures(User $user, Project $project): bool
    {
        return $project->is_paid && $this->view($user, $project);
    }
}
