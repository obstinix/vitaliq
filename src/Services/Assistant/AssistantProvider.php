<?php

declare(strict_types=1);

namespace Vitaliq\Services\Assistant;

interface AssistantProvider
{
    public function name(): string;

    /**
     * @param list<array{role:string,content:string}> $messages
     * @return array{text:string,refused:bool}
     */
    public function reply(string $system, array $messages): array;
}
