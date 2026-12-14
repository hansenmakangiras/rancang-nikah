<?php

namespace App\Services;

use App\Models\Project;
use App\Models\RitualTemplate;
use Illuminate\Support\Facades\DB;

class ProjectRundownService
{
    public function generate(Project $project): void
    {
        DB::transaction(function () use ($project): void {
            $lockedProject = Project::query()
                ->whereKey($project->id)
                ->lockForUpdate()
                ->firstOrFail();

            $existingRundowns = $lockedProject->rundowns()->get();

            if ($existingRundowns->isNotEmpty()) {
                if ($lockedProject->is_paid) {
                    $templates = RitualTemplate::query()
                        ->where('cultural_preset_id', $lockedProject->cultural_preset_id)
                        ->where('event_mode', 'combined_one_day')
                        ->get()
                        ->keyBy('title');

                    foreach ($existingRundowns as $rundown) {
                        if (filled($rundown->mc_script)) {
                            continue;
                        }

                        $template = $templates->get($rundown->title);
                        $rundown->update([
                            'mc_script' => $this->scriptFor(
                                $template?->mc_script_template,
                                $lockedProject,
                                $rundown->title,
                            ),
                        ]);
                    }
                }

                return;
            }

            $templates = RitualTemplate::query()
                ->where('cultural_preset_id', $lockedProject->cultural_preset_id)
                ->where('event_mode', 'combined_one_day')
                ->orderBy('sequence_order')
                ->get();

            $items = $templates->map(fn (RitualTemplate $template): array => [
                'sequence_order' => $template->sequence_order,
                'time_range' => $template->default_time_range,
                'title' => $template->title,
                'description' => $template->description,
                'person_in_charge' => null,
                'mc_script' => $lockedProject->is_paid
                    ? $this->scriptFor($template->mc_script_template, $lockedProject, $template->title)
                    : null,
            ])->all();

            if ($items === []) {
                $items = $this->defaultItems($lockedProject);
            }

            foreach ($items as $item) {
                $lockedProject->rundowns()->create($item);
            }
        });
    }

    /**
     * @return list<array{
     *     sequence_order: int,
     *     time_range: string|null,
     *     title: string,
     *     description: string,
     *     person_in_charge: null,
     *     mc_script: string|null
     * }>
     */
    private function defaultItems(Project $project): array
    {
        return [
            [
                'sequence_order' => 1,
                'time_range' => $project->akad_time,
                'title' => 'Akad Nikah',
                'description' => 'Rangkaian akad dan pencatatan pernikahan.',
                'person_in_charge' => null,
                'mc_script' => $project->is_paid ? $this->genericScript($project, 'Akad Nikah') : null,
            ],
            [
                'sequence_order' => 2,
                'time_range' => $project->resepsi_time,
                'title' => 'Resepsi',
                'description' => 'Jamuan dan ramah tamah bersama tamu undangan.',
                'person_in_charge' => null,
                'mc_script' => $project->is_paid ? $this->genericScript($project, 'Resepsi') : null,
            ],
        ];
    }

    private function scriptFor(?string $template, Project $project, string $title): string
    {
        if (! filled($template)) {
            return $this->genericScript($project, $title);
        }

        return str_replace(
            ['{{groom_name}}', '{{bride_name}}', '{{groom_parents}}', '{{bride_parents}}'],
            [$project->groom_full_name, $project->bride_full_name, $project->groom_parents, $project->bride_parents],
            $template,
        );
    }

    private function genericScript(Project $project, string $title): string
    {
        return 'Hadirin yang kami hormati, acara selanjutnya adalah '.$title.' untuk '
            .$project->groom_full_name.' dan '.$project->bride_full_name
            .'. Mohon menempati tempat yang telah disediakan.';
    }
}
