<?php

declare(strict_types=1);

namespace Vitaliq\Support;

/**
 * The words of the homepage's film. How each chapter is lit and shot is in
 * public/assets/js/film/story.js, under the same ids. The six middle chapters
 * carry the workflow's own status names.
 */
final class SampleFilm
{
    /**
     * @return array<string,array{step:string,title:string,text:string,side:string}>
     */
    public static function chapters(): array
    {
        $status = static fn (string $key): string => t(Labels::STATUSES[$key]);
        return [
            'open' => ['step' => t('Start'), 'title' => t('Every result begins as an empty tube.'), 'text' => t('Follow one sample through Vitaliq, from the first request to the map of a country.'), 'side' => 'left'],
            'submitted' => ['step' => $status('submitted'), 'title' => t('A request gives it a name.'), 'text' => t('The patient gets a reference. From here on, every step is recorded against it.'), 'side' => 'right'],
            'assigned' => ['step' => $status('assigned'), 'title' => t('Someone is on the way.'), 'text' => t('One named person is responsible for the collection, at a time the patient asked for.'), 'side' => 'left'],
            'collected' => ['step' => $status('sample_collected'), 'title' => t('One swab, then the seal.'), 'text' => t('The specimen type, the time and the tube’s barcode are recorded as it is taken.'), 'side' => 'right'],
            'testing' => ['step' => $status('in_progress'), 'title' => t('Then the laboratory takes over.'), 'text' => t('Laboratory values are compared with reference ranges for the patient’s age and sex.'), 'side' => 'left'],
            'recorded' => ['step' => $status('completed'), 'title' => t('Two people must agree.'), 'text' => t('For laboratory orders, whoever enters a result cannot be the one who verifies it.'), 'side' => 'right'],
            'available' => ['step' => $status('result_available'), 'title' => t('The answer comes back.'), 'text' => t('The patient reads it, and anyone holding the report can check that it is genuine.'), 'side' => 'left'],
            'map' => ['step' => t('Public health'), 'title' => t('One tube, one point on the map.'), 'text' => t('Health officers see results by state and date, without the name. Taller and darker means a higher share of positive tests.'), 'side' => 'left'],
            'begin' => ['step' => t('Begin'), 'title' => t('Start with one sample.'), 'text' => t('Send a request, then watch it move through the stages you have just seen.'), 'side' => 'left'],
        ];
    }
}
