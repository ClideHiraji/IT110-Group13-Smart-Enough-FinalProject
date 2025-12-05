<?php

namespace App\Policies;

use App\Models\UserQuestion;
use App\Models\User;

class UserQuestionPolicy
{
    public function update(User $user, UserQuestion $userQuestion): bool
    {
        return $user->id === $userQuestion->user_id;
    }

    public function delete(User $user, UserQuestion $userQuestion): bool
    {
        return $user->id === $userQuestion->user_id;
    }
}
